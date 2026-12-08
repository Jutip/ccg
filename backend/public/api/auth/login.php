<?php

header('Content-Type: application/json; charset=utf-8');

require __DIR__ . '/../../../config/session.php';

if($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed.'
    ]);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid request data.'
    ]);
    exit;
}

$email = $input['email'] ?? '';
$password = $input['password'] ?? '';

if(!is_string($email) || !is_string($password)) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid login credentials.'
    ]);
    exit;
}

$email = strtolower(trim($email));

if(
    !filter_var($email, FILTER_VALIDATE_EMAIL) || 
    strlen($email) > 150 || 
    strlen($password) < 8 || 
    strlen($password) > 72
) {

    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid email or password.'
    ]);
    exit;
}

try{
    $pdo = require __DIR__ . '/../../../config/database.php';

    $sql = "SELECT 
        user_id, 
        full_name, 
        email, 
        password_hash 
        FROM users 
        WHERE email = :email
        LIMIT 1";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':email' => $email]);

$user = $stmt->fetch();

if (
    !$user || 
    !password_verify($password, $user['password_hash'])
) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid email or password.'
    ]);
    exit;
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    throw new RuntimeException('Session was not started.');
}

session_regenerate_id(true);

$_SESSION['user_id'] = (int) $user['user_id'];
$_SESSION['full_name'] = $user['full_name'];
$_SESSION['email'] = $user['email'];
$_SESSION['last_activity'] = time();

echo json_encode([
    'success' => true,
    'message' => 'Login successful.',
    'user' => [
        'user_id' => (int) $user['user_id'],
        'full_name' => $user['full_name'],
        'email' => $user['email']
    ]
]);

} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'An unexpected error occurred. Please try again later.'
    ]);
}