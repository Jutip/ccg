<?php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/../../../config/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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

if(!is_array($input)) {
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
    !(is_string($vehicleIdInput) && !ctype_digit($vehicleIdInput))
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

$vehicleName = $input['vehicle_name'] ?? null;
$brand = $input['brand'] ?? null;
$model = $input['model'] ?? null;
$yearInput = $input['vehicle_year'] ?? null;
$plateNumber = $input['plate_number'] ?? null;

if (
    !is_string($vehicleName) ||
    !is_string($brand) ||
    !is_string($model) ||
    (!is_int($yearInput) && !(is_string($yearInput) && ctype_digit($yearInput))) ||
    (!is_string($plateNumber) && $plateNumber !== null)
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid input types.'
    ]);
    exit;
}

$vehicleName = trim($vehicleName);
$brand = trim($brand);
$model = trim($model);
$plateNumber = trim($plateNumber ?? '');
$vehicleYear = (int) $yearInput;

if(
    strlen($vehicleName) < 1 ||
    strlen($vehicleName) > 100 ||
    strlen($brand) < 1 ||
    strlen($brand) > 100 ||
    strlen($model) < 1 ||
    strlen($model) > 100 ||
    $vehicleYear < 1901 ||
    $vehicleYear > (int)date("Y") + 1 ||
    strlen($plateNumber) > 20
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Please provide valid vehicle details.'
    ]);
    exit;
}

if ($plateNumber === '') {
    $plateNumber = null;
}

try {
    $pdo = require __DIR__ . '/../../../config/database.php';

    $userId = $_SESSION['user_id'];
    
    $check = $pdo->prepare(
        "SELECT vehicle_id
         FROM vehicles
         WHERE vehicle_id = :vehicle_id
         AND user_id = :user_id
         LIMIT 1");

    $check->execute([
        ':vehicle_id' => $vehicleId,
        ':user_id' => $userId
    ]);

    if (!$check->fetch()) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Vehicle not found.'
        ]);
        exit;
    }

    $sql = "UPDATE vehicles
            SET
                vehicle_name = :vehicle_name,
                brand = :brand,
                model = :model,
                vehicle_year = :vehicle_year,
                plate_number = :plate_number
            WHERE vehicle_id = :vehicle_id
            AND user_id = :user_id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':vehicle_name' => $vehicleName,
        ':brand' => $brand,
        ':model' => $model,
        ':vehicle_year' => $vehicleYear,
        ':plate_number' => $plateNumber,
        ':vehicle_id' => $vehicleId,
        ':user_id' => $userId
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Vehicle updated successfully!',
        'vehicle_id' => $vehicleId
    ]);
} catch (Throwable $e) {

    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to update vehicle.'
    ]);
}