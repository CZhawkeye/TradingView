<?php
// Funkce pro načtení konfigurace serverů
function get_server_config() {
    $config_file = '../config/server_commands.json';
    return json_decode(file_get_contents($config_file), true);
}

// Funkce pro získání výchozího serveru
function get_default_server($server_config) {
    $default_server = array_filter($server_config, function($config) {
        return isset($config['default']) && $config['default'];
    });
    return key($default_server);
}

// Funkce pro získání cest k dokumentaci
function get_documentation_paths($server_config) {
    return [
        'howto' => $server_config['global_config']['howto_path'],
        'cblrep_405_406' => $server_config['global_config']['cblrep_405_406_path'],
        'cblrep_407_408' => $server_config['global_config']['cblrep_407_408_path']
    ];
}
?>
