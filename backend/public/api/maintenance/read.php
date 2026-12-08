<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../../config/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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

try {
    $pdo = require __DIR__ . '/../../../config/database.php';
    $userId = $_SESSION['user_id'];

    $sql = "SELECT
                m.maintenance_id,
                m.vehicle_id,
                v.vehicle_name,
                v.brand,
                v.model,
                m.maintenance_type,
                m.maintenance_date,
                m.next_maintenance_date,
                m.notes,

                CASE
                    WHEN m.next_maintenance_date IS NULL
                        THEN 'Unscheduled'

                    WHEN m.next_maintenance_date < CURDATE()
                        THEN 'Overdue'

                    WHEN m.next_maintenance_date = CURDATE()
                        THEN 'Due Today'

                    ELSE 'Upcoming'
                END AS maintenance_status,

                DATEDIFF(
                    m.next_maintenance_date,
                    CURDATE()
                ) AS days_until_next_maintenance
            FROM maintenance_records m
            INNER JOIN vehicles v
                ON m.vehicle_id = v.vehicle_id
            WHERE v.user_id = :user_id
            ORDER BY
                (m.next_maintenance_date IS NULL) ASC,
                m.next_maintenance_date ASC,
                m.maintenance_date DESC";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':user_id' => $userId
    ]);

    $records = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'message' => 'Maintenance records retrieved successfully.',
        'total_records' => count($records),
        'maintenance_records' => $records
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to retrieve maintenance records.'
    ]);
}