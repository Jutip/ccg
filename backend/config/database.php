<?php

$host='127.0.0.1';
$port ='3306';
$username ='root';
$password='Anadon312006';
$dbname='car_care_guide';

$dsn = "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $username, $password, $options);
    return $pdo;
} catch (PDOException $e) {
    error_log($e->getMessage());
    throw new RuntimeException('Database connection failed: ' . $e->getMessage());
}