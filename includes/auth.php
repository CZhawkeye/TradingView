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
    // Kontrola existence session user_id
    if (!isset($_SESSION['user_id'])) {
        return false;
    }
    
    // Kontrola timeoutu session
    if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > SESSION_TIMEOUT)) {
        // Session vypršela, odhlásíme uživatele
        session_unset();
        session_destroy();
        if (!headers_sent()) {
            header("Location: /login.php?timeout=1");
            exit();
        }
        return false;
    }
    
    // Aktualizace času poslední aktivity
    $_SESSION['last_activity'] = time();
    return true;
}

function require_login() {
    if (!is_user_logged_in()) {
        header("Location: /login.php");
        exit();
    }
}
?>
