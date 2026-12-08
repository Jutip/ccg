<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../../config/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
$maintenanceType = $input['maintenance_type'] ?? '';
$maintenanceDate = $input['maintenance_date'] ?? '';
$nextDate = $input['next_maintenance_date'] ?? null;
$notes = $input['notes'] ?? '';

if (
    (!is_int($vehicleIdInput) &&
     !(is_string($vehicleIdInput) && ctype_digit($vehicleIdInput))) ||
    !is_string($maintenanceType) ||
    !is_string($maintenanceDate) ||
    (!is_string($nextDate) && $nextDate !== null) ||
    (!is_string($notes) && $notes !== null)
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid input types.'
    ]);
    exit;
}

$vehicleId = (int) $vehicleIdInput;
$maintenanceType = trim($maintenanceType);
$maintenanceDate = trim($maintenanceDate);
$notes = trim($notes ?? '');
$nextDate = $nextDate !== null ? trim($nextDate) : null;

if ($nextDate === '') {
    $nextDate = null;
}

if ($notes === '') {
    $notes = null;
}

$isValidDate = static function ($date) {
    if (!is_string($date)) {
        return false;
    }
    $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $date);

    return $parsed !== false && $parsed->format('Y-m-d') === $date;
};

if (
    $vehicleId < 1 ||
    strlen($maintenanceType) < 1 ||
    strlen($maintenanceType) > 100 ||
    !$isValidDate($maintenanceDate) ||
    ($nextDate !== null && !$isValidDate($nextDate)) ||
    ($nextDate !== null && $nextDate <= $maintenanceDate) ||
    ($notes !== null && strlen($notes) > 5000)
) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => 'Please provide valid maintenance information.'
    ]);
    exit;
}

try {
    $pdo = require __DIR__ . '/../../../config/database.php';
    $userId = $_SESSION['user_id'];

    $check = $pdo->prepare(
        "SELECT vehicle_id
         FROM vehicles
         WHERE vehicle_id = :vehicle_id
         AND user_id = :user_id
         LIMIT 1"
    );

    $check->execute([
        ':vehicle_id' => $vehicleId,
        ':user_id' => $userId
    ]);

    if (!$check->fetch()) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Vehicle not found in your garage.'
        ]);
        exit;
    }

    $sql = "INSERT INTO maintenance_records
            (
                vehicle_id,
                maintenance_type,
                maintenance_date,
                next_maintenance_date,
                notes
            )
            VALUES
            (
                :vehicle_id,
                :maintenance_type,
                :maintenance_date,
                :next_maintenance_date,
                :notes
            )";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':vehicle_id' => $vehicleId,
        ':maintenance_type' => $maintenanceType,
        ':maintenance_date' => $maintenanceDate,
        ':next_maintenance_date' => $nextDate,
        ':notes' => $notes
    ]);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Maintenance record added successfully!',
        'maintenance_id' => $pdo->lastInsertId()
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to add maintenance record.'
    ]);
}