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

$vehicleIdInput = $input['vehicle_id'] ?? null;

if (
    !is_int($vehicleIdInput) &&
    !(is_string($vehicleIdInput) && ctype_digit($vehicleIdInput))
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid vehicle ID.'
    ]);
    exit;
}

$vehicleId = (int) $vehicleIdInput;

if ($vehicleId < 1) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid vehicle ID.'
    ]);
    exit;
}

try {

    $pdo = require __DIR__ . '/../../../config/database.php';
    $userId = $_SESSION['user_id'];
    $sql = "DELETE FROM vehicles
            WHERE vehicle_id = :vehicle_id
            AND user_id = :user_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':vehicle_id' => $vehicleId,
        ':user_id' => $userId
    ]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Vehicle not found.'
        ]);
        exit;
    }

    echo json_encode([
        'success' => true,
        'message' => 'Vehicle deleted successfully!',
        'vehicle_id' => $vehicleId
    ]);
} catch (Throwable $e) {

    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to delete vehicle.'
    ]);
}