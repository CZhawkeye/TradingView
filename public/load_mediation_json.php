<?php
// Přidáno pro kontrolu sessions
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';
require_once '../includes/mediation_visualizer_functions.php';

// Kontrola, zda je uživatel přihlášen
if (!is_user_logged_in()) {
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Session expired or user not logged in']);
    exit;
}

header('Content-Type: application/json');

// Získání parametru index souboru
$file_index = isset($_GET['file_index']) ? intval($_GET['file_index']) : -1;

// Získání seznamu dostupných souborů
$files = get_mediation_files();

// Kontrola, zda index existuje
if ($file_index < 0 || !isset($files[$file_index])) {
    echo json_encode(['error' => 'Invalid file index']);
    exit;
}

// Načtení vybraného souboru
$file_path = $files[$file_index]['path'];
$content = load_mediation_json($file_path);

if ($content === false) {
    echo json_encode(['error' => 'Failed to load JSON file']);
    exit;
}

// Dekódování JSON obsahu pro kontrolu validity
$json_data = json_decode($content, true);
if ($json_data === null && json_last_error() !== JSON_ERROR_NONE) {
    echo json_encode(['error' => 'Invalid JSON format: ' . json_last_error_msg()]);
    exit;
}

// Předání dat klientovi - vrátíme původní obsah (bez re-enkódování pro zachování přesného formátu)
echo $content;
?>
