<?php
require_once dirname(__DIR__) . '/config/config.php';

function authenticate_user($username, $password) {
    global $pdo;
    
    $stmt = $pdo->prepare("SELECT id, password FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        return true;
    }
    return false;
}

function get_user_id($username) {
    global $pdo;
    
    $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    return $user ? $user['id'] : null;
}

function is_user_logged_in() {
    return isset($_SESSION['user_id']);
}

function require_login() {
    if (!is_user_logged_in()) {
        header("Location: /login.php");
        exit();
    }
}
?>
