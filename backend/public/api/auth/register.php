
<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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

$fullName = $input['full_name'] ?? '';
$email = $input['email'] ?? '';
$password = $input['password'] ?? '';

if (!is_string($fullName) ||
    !is_string($email) ||
    !is_string($password)) {

    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid input types.'
    ]);
    exit;
}

$fullName = trim($fullName);
$email = strtolower(trim($email));

if (
    strlen($fullName) < 2 ||
    strlen($fullName) > 100 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 150 ||
    strlen($password) < 8 ||
    strlen($password) > 72
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Please provide valid registration details. Password must be 8-72 characters.'
    ]);
    exit;
}

try {

    $pdo = require __DIR__ . '/../../../config/database.php';
    $checkEmail = $pdo->prepare("SELECT user_id FROM users WHERE email = :email LIMIT 1");
    $checkEmail->execute([':email' => $email]);

    if ($checkEmail->fetch()) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'error' => 'Email already registered.'
        ]);
        exit;
    }

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $sql = "INSERT INTO users (full_name, email, password_hash) VALUES (:full_name, :email, :password_hash)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':full_name' => $fullName,
        ':email' => $email,
        ':password_hash' => $hashedPassword
    ]);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Account created successfully!',
        'user_id' => $pdo->lastInsertId()
    ]);

} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to register user. Please try again.'
    ]);

}
