<?php
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';
require_once '../includes/functions.php';
require_once '../includes/server_config.php';
require_once '../includes/dashboard_functions.php';

// Kontrola přihlášení uživatele
if (!is_user_logged_in()) {
    header("Location: login.php");
    exit();
}

// Získání konfigurace serverů
$server_config = get_server_config();

// Získání výchozího serveru
$default_server = get_default_server($server_config);

// Získání cesty k dokumentaci
$documentation_paths = get_documentation_paths($server_config);

// Kontrola existence souboru howto.html
$howto_exists = file_exists($documentation_paths['howto']) ? 'howto.html exists' : 'howto.html does not exist';

// Načtení šablony hlavičky
include '../includes/header.php';
?>

<script>
    var documentationPaths = <?php echo json_encode($documentation_paths); ?>;
</script>

<div class="container-fluid">
    <div class="row">
        <!-- Levý panel -->
        <?php include '../includes/sidebar.php'; ?>

        <!-- Pravý panel -->
        <main class="col-md-9 ms-sm-auto col-lg-10 px-md-4 main-content">
            <?php include '../includes/dashboard_header.php'; ?>

            <div id="server-dashboard" class="grid-container" style="display: none;">
                <!-- Zde se bude dynamicky načítat obsah pro vybraný server -->
            </div>

            <div id="command-output" class="mt-4" style="display: none;">
                <!-- Zde se bude zobrazovat výstup příkazů -->
            </div>

            <div id="documentation-content" class="mt-4" style="display: none;">
                <!-- Zde se bude zobrazovat obsah dokumentace -->
            </div>

            <div id="monitoring-tool-content" class="mt-4" style="display: none;">
                <!-- Zde se bude zobrazovat obsah monitorovacích nástrojů -->
            </div>

            <!-- Kontrola existence souboru howto.html -->
            <div id="howto-check" style="display: none;">
                <?php echo $howto_exists; ?>
            </div>
        </main>
    </div>
</div>

<?php include '../includes/footer.php'; ?>
