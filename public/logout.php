<?php
session_start();
require_once '../config/config.php';
require_once '../includes/functions.php';

// Kontrola, zda je uživatel přihlášen
if (isset($_SESSION['user_id'])) {
    // Zaznamenání odhlášení do logu
    log_event("Uživatel " . $_SESSION['username'] . " se odhlásil", 'info');

    // Zrušení všech session proměnných
    $_SESSION = array();

    // Pokud je používáno session cookie, smažeme ho
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }

    // Zničení session
    session_destroy();
}

// Přesměrování na přihlašovací stránku
header("Location: login.php");
exit();
?>
