<?php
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
