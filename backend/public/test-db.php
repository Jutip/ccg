
<?php

header('Content-Type: text/plain; charset=utf-8');

try {

    $pdo = require __DIR__ . '/../config/database.php';

    $tables = $pdo->query("SHOW TABLES")
                  ->fetchAll(PDO::FETCH_COLUMN);

    echo "Database connection successful!\n\n";

    echo "Connected database: car_care_guide\n\n";

    echo "Available tables:\n";

    foreach ($tables as $table) {
        echo "- " . $table . "\n";
    }

} catch (Throwable $e) {

    http_response_code(500);

    error_log($e->getMessage());

    echo "Database connection failed. Check your PHP error log.";

}
