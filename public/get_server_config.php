<?php
// Přidáno pro kontrolu sessions
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';

// Kontrola, zda je uživatel přihlášen
if (!is_user_logged_in()) {
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Session expired or user not logged in']);
    exit;
}

header('Content-Type: application/json');
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');

$server = $_GET['server'] ?? '';

$config_file = '../config/server_commands.json';
if (file_exists($config_file)) {
    $config = json_decode(file_get_contents($config_file), true);
    if (isset($config[$server])) {
        echo json_encode($config[$server]);
    } else {
        echo json_encode(['error' => 'Server configuration not found']);
    }
} else {
    echo json_encode(['error' => 'Configuration file not found']);
}
?>
