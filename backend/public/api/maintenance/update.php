<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../../config/session.php';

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

$maintenanceType = $input['maintenance_type'] ?? '';
$maintenanceDate = $input['maintenance_date'] ?? '';
$nextDate = $input['next_maintenance_date'] ?? null;
$notes = $input['notes'] ?? null;

if (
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

$maintenanceType = trim($maintenanceType);
$maintenanceDate = trim($maintenanceDate);
$nextDate = $nextDate !== null ? trim($nextDate) : null;
$notes = $notes !== null ? trim($notes) : null;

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
        "SELECT m.maintenance_id
         FROM maintenance_records m
         INNER JOIN vehicles v
            ON m.vehicle_id = v.vehicle_id
         WHERE m.maintenance_id = :maintenance_id
         AND v.user_id = :user_id
         LIMIT 1"
    );

    $check->execute([
        ':maintenance_id' => $maintenanceId,
        ':user_id' => $userId
    ]);

    if (!$check->fetch()) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Maintenance record not found.'
        ]);
        exit;
    }

    $sql = "UPDATE maintenance_records
            SET
                maintenance_type = :maintenance_type,
                maintenance_date = :maintenance_date,
                next_maintenance_date = :next_date,
                notes = :notes
            WHERE maintenance_id = :maintenance_id
            AND vehicle_id IN (
                SELECT vehicle_id
                FROM vehicles
                WHERE user_id = :user_id
            )";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':maintenance_type' => $maintenanceType,
        ':maintenance_date' => $maintenanceDate,
        ':next_date' => $nextDate,
        ':notes' => $notes,
        ':maintenance_id' => $maintenanceId,
        ':user_id' => $userId
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Maintenance record updated successfully!',
        'maintenance_id' => $maintenanceId
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to update maintenance record.'
    ]);

}