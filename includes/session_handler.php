<?php
session_start();
require_once '../config/config.php'; // Soubor s vaší konfigurací a funkcí check_session_timeout

check_session_timeout();
?>
