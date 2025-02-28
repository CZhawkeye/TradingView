<?php
require_once '../config/config.php';
require_once '../includes/server_config.php';
require_once '../includes/dashboard_functions.php';

if (!isset($_GET['server'])) {
    echo "Chyba: Nebyl specifikován žádný server.";
    exit;
}

$server = $_GET['server'];
$server_config = get_server_config();

if (!isset($server_config[$server])) {
    echo "Chyba: Neplatná konfigurace serveru.";
    exit;
}

$config = $server_config[$server];
echo get_server_buttons($server, $config);
?>
