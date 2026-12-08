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

    $vehicleSql = "SELECT COUNT(*) 
                    AS total_vehicles
                    FROM vehicles
                    WHERE user_id = :user_id";

    $vehicleStmt = $pdo->prepare($vehicleSql);

    $vehicleStmt->execute([
        ':user_id' => $userId
    ]);

    $vehicleCount = $vehicleStmt->fetch();

    $maintenanceSql = "SELECT
        COUNT(m.maintenance_id) AS total_maintenance_records,

        COALESCE(SUM(
            CASE
                WHEN m.next_maintenance_date > CURDATE()
                THEN 1 ELSE 0
            END
        ), 0) AS upcoming_maintenance,

        COALESCE(SUM(
            CASE
                WHEN m.next_maintenance_date = CURDATE()
                THEN 1 ELSE 0
            END
        ), 0) AS due_today,

        COALESCE(SUM(
            CASE
                WHEN m.next_maintenance_date < CURDATE()
                THEN 1 ELSE 0
            END
        ), 0) AS overdue_maintenance,

        COALESCE(SUM(
            CASE
                WHEN m.next_maintenance_date IS NULL
                THEN 1 ELSE 0
            END
        ), 0) AS unscheduled_maintenance

        FROM maintenance_records m
        INNER JOIN vehicles v
            ON m.vehicle_id = v.vehicle_id
        WHERE v.user_id = :user_id";

    $maintenanceStmt = $pdo->prepare($maintenanceSql);

    $maintenanceStmt->execute([
        ':user_id' => $userId
    ]);

    $maintenanceCount = $maintenanceStmt->fetch();

    $reminderSql = "SELECT
        m.maintenance_id,
        m.vehicle_id,
        v.vehicle_name,
        v.brand,
        v.model,
        m.maintenance_type,
        m.next_maintenance_date,

        DATEDIFF(
            m.next_maintenance_date,
            CURDATE()
        ) AS days_until_next_maintenance,

        CASE
            WHEN m.next_maintenance_date < CURDATE()
                THEN 'Overdue'
            WHEN m.next_maintenance_date = CURDATE()
                THEN 'Due Today'
            ELSE 'Upcoming'
        END AS maintenance_status

        FROM maintenance_records m
        INNER JOIN vehicles v
            ON m.vehicle_id = v.vehicle_id
        WHERE v.user_id = :user_id
        AND m.next_maintenance_date IS NOT NULL
        ORDER BY
            m.next_maintenance_date ASC,
            m.maintenance_id DESC
        LIMIT 5";

    $reminderStmt = $pdo->prepare($reminderSql);

    $reminderStmt->execute([
        ':user_id' => $userId
    ]);

    $reminders = $reminderStmt->fetchAll();

    $historySql = "SELECT
        m.maintenance_id,
        m.vehicle_id,
        v.vehicle_name,
        v.brand,
        v.model,
        m.maintenance_type,
        m.maintenance_date,
        m.next_maintenance_date,
        m.notes
        FROM maintenance_records m
        INNER JOIN vehicles v
            ON m.vehicle_id = v.vehicle_id
        WHERE v.user_id = :user_id
        ORDER BY
            m.maintenance_date DESC,
            m.maintenance_id DESC
        LIMIT 5";

    $historyStmt = $pdo->prepare($historySql);

    $historyStmt->execute([
        ':user_id' => $userId
    ]);

    $history = $historyStmt->fetchAll();

    echo json_encode([
        'success' => true,
        'message' => 'Dashboard data retrieved successfully.',

        'summary' => [
            'total_vehicles' => (int) $vehicleCount['total_vehicles'],
            'total_maintenance_records' =>
                (int) $maintenanceCount['total_maintenance_records'],
            'upcoming_maintenance' =>
                (int) $maintenanceCount['upcoming_maintenance'],
            'due_today' =>
                (int) $maintenanceCount['due_today'],
            'overdue_maintenance' =>
                (int) $maintenanceCount['overdue_maintenance'],
            'unscheduled_maintenance' =>
                (int) $maintenanceCount['unscheduled_maintenance']
        ],
        'maintenance_reminders' => $reminders,
        'recent_maintenance' => $history
    ]);
} catch (Throwable $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Unable to retrieve dashboard information.'
    ]);
}