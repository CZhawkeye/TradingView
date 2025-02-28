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

require_once '../includes/server_config.php';
require_once '../includes/functions.php';

function fetchServerLogs() {
    $server_config = get_server_config();
    $active_servers = array_filter($server_config, function($config) {
        return isset($config['status']) && $config['status'] === 'active' &&
               isset($config['buttons']) && array_search('ITO LOG', array_column($config['buttons'], 'label')) !== false;
    });

    $logs = [];
    foreach ($active_servers as $server => $config) {
        $ito_log_button = array_filter($config['buttons'], function($button) {
            return $button['label'] === 'ITO LOG';
        });
        $ito_log_button = reset($ito_log_button);
        
        if ($ito_log_button) {
            $cmd_id = $ito_log_button['cmd_id'];
            $host = $config['host'];
            $port = $config['port'];
            
            $command = "/usr/bin/python3 /var/www/html/monitoring/bin/tcpclient.py {$host} {$port} {$cmd_id}";
            $output = [];
            exec($command, $output, $return_var);
            
            if ($return_var === 0) {
                $logs[$server] = implode("\n", $output);
            } else {
                $logs[$server] = "Error fetching log for server {$server}";
            }
        }
    }

    return $logs;
}

$logs = fetchServerLogs();
header('Content-Type: application/json');
echo json_encode($logs, JSON_PRETTY_PRINT);
?>
