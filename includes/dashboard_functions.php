<?php
// Funkce pro získání HTML kódu tlačítek pro server
function get_server_buttons($server, $config) {
    $buttons_html = '';
    foreach ($config['buttons'] as $button) {
        $buttons_html .= sprintf(
            '<button class="btn %s tool-button" onclick="sendCommand(%d, \'%s\')" title="%s">
                <div>
                    <i class="%s"></i>
                    <div class="label">%s</div>
                </div>
            </button>',
            $button['class'],
            $button['cmd_id'],
            $button['label'],
            $button['label'],
            $button['icon'],
            $button['label']
        );
    }
    return $buttons_html;
}
?>
