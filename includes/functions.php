<?php
require_once dirname(__DIR__) . '/config/config.php';

function execute_tcpclient($server, $port, $cmd_id, $ext_sys = null, $portal_name = null) {
    $command = "/usr/bin/python3 /var/www/html/monitoring/bin/tcpclient.py $server $port $cmd_id";
    if ($ext_sys && $portal_name) {
        $command .= " $ext_sys $portal_name";
    }
    return shell_exec($command);
}

function log_event($message, $level = 'info') {
    $log_file = LOG_DIR . '/app_' . date('Y-m-d') . '.log';
    $timestamp = date('Y-m-d H:i:s');
    $log_message = "[$timestamp] [$level] $message" . PHP_EOL;
    file_put_contents($log_file, $log_message, FILE_APPEND);
}

function get_servers() {
    global $pdo;
    $stmt = $pdo->query("SELECT * FROM servers");
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function log_command_execution($user_id, $server_id, $command_id, $ext_sys, $portal_name, $status) {
    global $pdo;
    $stmt = $pdo->prepare("INSERT INTO command_history (user_id, server_id, command_id, ext_sys, portal_name, status) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$user_id, $server_id, $command_id, $ext_sys, $portal_name, $status]);
}

function is_admin() {
    global $pdo;
    $stmt = $pdo->prepare("SELECT is_admin FROM users WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    return $user && $user['is_admin'] == 1;
}

// Další pomocné funkce můžete přidat zde
?>
