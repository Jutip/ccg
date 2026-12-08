<?php
header('Content-Type: application/json; charset=utf-8');

require __DIR__ . '/../../../config/session.php';

if($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed.'
    ]);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'error' => 'You are not logged in.'
    ]);
    exit;
}

echo json_encode([
    'success' => true,
    'user' => [
        'user_id' => $_SESSION['user_id'],
        'full_name' => $_SESSION['full_name'],
        'email' => $_SESSION['email']
    ]
]);