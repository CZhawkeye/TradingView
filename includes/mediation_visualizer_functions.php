<?php
// Funkce pro načtení konfigurace vizualizéru
function get_mediation_visualizer_config() {
    $config_file = dirname(__DIR__) . '/config/mediation_visualizer.json';
    if (file_exists($config_file)) {
        $config = json_decode(file_get_contents($config_file), true);
        return $config;
    }
    return false;
}

// Funkce pro získání seznamu dostupných souborů vizualizéru
function get_mediation_files() {
    $config = get_mediation_visualizer_config();
    if ($config && isset($config['files'])) {
        return $config['files'];
    }
    return [];
}

// Funkce pro načtení obsahu JSON souboru
function load_mediation_json($file_path) {
    if (file_exists($file_path)) {
        $content = file_get_contents($file_path);
        return $content;
    }
    return false;
}
?>
