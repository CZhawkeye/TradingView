<?php
// Databázová konfigurace
define('DB_HOST', 'localhost');
define('DB_NAME', 'ime1	_monitoring');
define('DB_USER', 'abc_user');
define('DB_PASS', 'hesloveslo');

// Časový limit relace (v sekundách)
define('SESSION_TIMEOUT', 14400); // 240 minut

// Cesta k adresáři s logy
define('LOG_DIR', dirname(__DIR__) . '/logs');

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec("SET NAMES utf8mb4");
} catch(PDOException $e) {
    die("CHYBA: Nelze se připojit k databázi. " . $e->getMessage());
}

// Funkce pro kontrolu vypršení platnosti relace
function check_session_timeout() {
    if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > SESSION_TIMEOUT)) {
        session_unset();
        session_destroy();
        header("Location: /login.php?timeout=1");
        exit();
    }
    $_SESSION['last_activity'] = time();
}

?>
