<?php
// Přidáno pro kontrolu sessions
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';

// Kontrola, zda je uživatel přihlášen
if (!is_user_logged_in()) {
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Uživatel není přihlášen nebo vypršela session']);
    exit;
}

header('Content-Type: application/json');

// Získání parametrů
$server = $_POST['server'] ?? '';
$cmd_id = $_POST['cmd_id'] ?? '';
$ext_sys = $_POST['ext_sys'] ?? '';
$portal = $_POST['portal'] ?? '';
$label = $_POST['label'] ?? ''; // Přidáno získání labelu

// Validace vstupů
if (empty($server) || empty($cmd_id)) {
    echo json_encode(['error' => 'Chybí povinné parametry']);
    exit;
}

// Načtení konfigurace serverů
$config_file = '../config/server_commands.json';
if (!file_exists($config_file)) {
    echo json_encode(['error' => 'Konfigurační soubor nenalezen']);
    exit;
}

$server_config = json_decode(file_get_contents($config_file), true);
if (!isset($server_config[$server])) {
    echo json_encode(['error' => 'Neplatná konfigurace serveru']);
    exit;
}

$host = $server_config[$server]['host'];
$port = $server_config[$server]['port'];

// Sestavení příkazu
$command = "/usr/bin/python3 /var/www/html/monitoring/bin/tcpclient.py {$host} {$port} {$cmd_id}";
if (!empty($ext_sys) && !empty($portal)) {
    $command .= " {$ext_sys} {$portal}";
}

// Spuštění příkazu
$output = [];
$return_var = 0;
exec($command, $output, $return_var);

if ($return_var !== 0) {
    echo json_encode([
        'error' => 'Chyba při spouštění příkazu', 
        'output' => implode("\n", $output),
        'label' => $label // Přidáno zahrnutí labelu i v případě chyby
    ]);
} else {
    echo json_encode([
        'success' => true, 
        'output' => implode("\n", $output),
        'label' => $label // Přidáno zahrnutí labelu
    ]);
}
?>
