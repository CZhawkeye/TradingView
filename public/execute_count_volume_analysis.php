<?php
// Přidáno pro kontrolu sessions
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';

// Kontrola, zda je uživatel přihlášen
if (!is_user_logged_in()) {
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'error' => 'Session expired or user not logged in']);
    exit;
}

header('Content-Type: application/json');

// Získání parametrů
$ext_sys = $_GET['ext_sys'] ?? '';
$portal = $_GET['portal'] ?? '';
$start_date = $_GET['start_date'] ?? '';
$end_date = $_GET['end_date'] ?? '';
$group_by = $_GET['group_by'] ?? 'day';

// Validace vstupů
if (empty($ext_sys) || empty($portal) || empty($start_date) || empty($end_date)) {
    echo json_encode(['success' => false, 'error' => 'Missing required parameters']);
    exit;
}

// URL pro naší Flask aplikaci
$flask_url = "/trend/api/data?system=" . urlencode($ext_sys) . 
             "&portal=" . urlencode($portal) . 
             "&start_date=" . urlencode($start_date) . 
             "&end_date=" . urlencode($end_date) . 
             "&group_by=" . urlencode($group_by);

try {
    // Vytvoření kontextu pro file_get_contents, který nám umožní nastavit timeout
    $context = stream_context_create([
        'http' => [
            'timeout' => 30, // Timeout v sekundách
            'ignore_errors' => true // Umožní nám získat obsah i při HTTP chybách
        ]
    ]);
    
    // Získání dat z Flask API
    $response = file_get_contents($flask_url, false, $context);
    
    // Kontrola, zda získání dat proběhlo úspěšně
    if ($response === false) {
        echo json_encode([
            'success' => false, 
            'error' => 'Failed to connect to the analysis service'
        ]);
        exit;
    }
    
    // Zjištění HTTP status kódu
    $status_line = $http_response_header[0];
    preg_match('{HTTP\/\S*\s(\d{3})}', $status_line, $match);
    $status = $match[1];
    
    if ($status !== '200') {
        echo json_encode([
            'success' => false, 
            'error' => 'Analysis service returned error: ' . $status,
            'details' => $response
        ]);
        exit;
    }
    
    // Dekódování JSON odpovědi
    $data = json_decode($response, true);
    
    // Kontrola, zda je odpověď validní JSON
    if ($data === null && json_last_error() !== JSON_ERROR_NONE) {
        echo json_encode([
            'success' => false, 
            'error' => 'Invalid response from analysis service',
            'json_error' => json_last_error_msg()
        ]);
        exit;
    }
    
    // Předání dat zpět klientovi
    echo $response;
} catch (Exception $e) {
    echo json_encode([
        'success' => false, 
        'error' => 'Exception occurred: ' . $e->getMessage()
    ]);
}
