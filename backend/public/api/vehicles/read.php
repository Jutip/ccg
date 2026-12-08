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

if(!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'error' => 'Please log in first.'
    ]);
    exit;
}

try {
    $pdo = require __DIR__ . '/../../../config/database.php';

    $userId = $_SESSION['user_id'];
    $sql = "SELECT 
                vehicle_id,
                vehicle_name,
                brand,
                model,
                vehicle_year,
                plate_number,
                created_at
            FROM vehicles 
            WHERE user_id = :user_id
            ORDER BY created_at DESC, vehicle_id DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([':user_id' => $userId]);
    $vehicles = $stmt->fetchAll();
    
    echo json_encode([
        'success' => true,
        'message' => 'Vehicles retrieved successfully.',
        'total_vehicles' => count($vehicles),
        'vehicles' => $vehicles
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to retrieve vehicles.'
    ]);
}