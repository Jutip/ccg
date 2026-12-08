<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../../config/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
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
        'error' => 'Please log in first.'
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

$maintenanceIdInput = $input['maintenance_id'] ?? null;

if (
    !is_int($maintenanceIdInput) &&
    !(is_string($maintenanceIdInput) && ctype_digit($maintenanceIdInput))
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid maintenance ID.'
    ]);
    exit;
}

$maintenanceId = (int) $maintenanceIdInput;

if ($maintenanceId < 1) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid maintenance ID.'
    ]);
    exit;
}

try {
    $pdo = require __DIR__ . '/../../../config/database.php';
    $userId = $_SESSION['user_id'];

    $sql = "DELETE m
            FROM maintenance_records AS m
            INNER JOIN vehicles AS v
                ON m.vehicle_id = v.vehicle_id
            WHERE m.maintenance_id = :maintenance_id
            AND v.user_id = :user_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':maintenance_id' => $maintenanceId,
        ':user_id' => $userId
    ]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Maintenance record not found.'
        ]);
        exit;
    }

    echo json_encode([
        'success' => true,
        'message' => 'Maintenance record deleted successfully!',
        'maintenance_id' => $maintenanceId
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to delete maintenance record.'
    ]);
}