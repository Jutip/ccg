<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../../config/session.php';

if($_SERVER['REQUEST_METHOD'] !== 'POST') {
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

$vehicleName = $input['vehicle_name'] ?? '';
$brand = $input['brand'] ?? '';
$model = $input['model'] ?? '';
$yearInput = $input['vehicle_year'] ?? null;
$plateNumber = $input['plate_number'] ?? '';

if(
    !is_string($vehicleName) ||
    !is_string($brand) ||
    !is_string($model) ||
    !is_string($plateNumber) && $plateNumber !== null ||
    !is_string($yearInput) && !is_int($yearInput)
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

$vehicleYear = filter_var ((string)$yearInput, FILTER_VALIDATE_INT);

if (
    strlen($vehicleName) < 1 ||
    strlen($vehicleName) > 100 ||
    strlen($brand) < 1 ||
    strlen($brand) > 100 ||
    strlen($model) < 1 ||
    strlen($model) > 100 ||
    $vehicleYear === false ||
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

    $sql = "INSERT INTO vehicles 
            (user_id, vehicle_name, brand, model, vehicle_year, plate_number) 
            VALUES 
            (:user_id, :vehicle_name, :brand, :model, :vehicle_year, :plate_number)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':user_id' => $_SESSION['user_id'],
        ':vehicle_name' => $vehicleName,
        ':brand' => $brand,
        ':model' => $model,
        ':vehicle_year' => $vehicleYear,
        ':plate_number' => $plateNumber === '' ? null : $plateNumber
    ]);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Vehicle added successfully.',
        'vehicle_id' => $pdo->lastInsertId()
    ]);
} catch (PDOException $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to add vehicle. Please try again.'
    ]);
}