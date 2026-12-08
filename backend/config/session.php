<?php

if (headers_sent($file, $line)) {
    throw new RuntimeException(
        "Headers already sent in {$file} on line {$line}"
    );
}
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'lax'
]);

if (session_status() === PHP_SESSION_NONE) {
    if (!session_start()) {
        throw new RuntimeException('Unable to start session.');
    }
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    throw new RuntimeException('Session is not active.');
}

$timeout = 1800;

if (
    isset($_SESSION['last_activity']) &&
    (time() - $_SESSION['last_activity']) > $timeout
) {
    $_SESSION = [];
    session_regenerate_id(true);
}