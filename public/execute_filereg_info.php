<?php
// Přidáno pro kontrolu sessions
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';

// Kontrola, zda je uživatel přihlášen
if (!is_user_logged_in()) {
    echo "Session expired or user not logged in";
    exit;
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $ext_sys = $_POST['ext_sys'];
    $portal = $_POST['portal'];
    $server = $_POST['server'];

    // Načtení konfigurace serveru
    $config_file = '../config/server_commands.json';
    $server_config = json_decode(file_get_contents($config_file), true);

    if (isset($server_config[$server])) {
        $host = $server_config[$server]['host'];
        $port = $server_config[$server]['port'];
        
        // Kontrola, zda server má konfiguraci pro filereg_info
        if (isset($server_config[$server]['filereg_info'])) {
            $command_id = $server_config[$server]['filereg_info']['cmd_id'];
            
            // Sestavení příkazu pro tcpclient.py
            $command = "python /var/www/html/monitoring/bin/tcpclient.py {$host} {$port} {$command_id},{$ext_sys},{$portal}";

            // Spuštění příkazu a zachycení výstupu
            exec($command, $output, $return_var);

            if ($return_var === 0) {
                echo implode("\n", $output);
            } else {
                echo "Error executing command: " . implode("\n", $output);
            }
        } else {
            echo "File registry Info command not configured for this server.";
        }
    } else {
        echo "Invalid server selected.";
    }
} else {
    echo "Invalid request method.";
}
?>
