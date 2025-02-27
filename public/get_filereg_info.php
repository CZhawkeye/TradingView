<?php
// Načtení konfigurace serverů
$config_file = '../config/server_commands.json';
$server_config = json_decode(file_get_contents($config_file), true);

// Filtrování pouze serverů (bez global_config)
$servers = array_filter(array_keys($server_config), function($key) {
    return $key !== 'global_config';
});
?>

<div class="container mt-4">
    <form id="fileregInfoForm">
        <div class="row g-3">
            <div class="col-md-4">
                <div class="form-group">
                    <label for="ext_sys">External System</label>
                    <input type="text" class="form-control" id="ext_sys" name="ext_sys" required>
                </div>
            </div>
            <div class="col-md-4">
                <div class="form-group">
                    <label for="portal">Portal</label>
                    <input type="text" class="form-control" id="portal" name="portal" required>
                </div>
            </div>
            <div class="col-md-4">
                <div class="form-group">
                    <label for="server">Server</label>
                    <select class="form-control" id="server" name="server" required>
                        <option value="">Select a server</option>
                        <?php foreach ($servers as $server): ?>
                            <option value="<?php echo htmlspecialchars($server); ?>"><?php echo htmlspecialchars($server); ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
            </div>
        </div>
        <div class="row mt-3">
            <div class="col-12">
                <button type="submit" class="btn btn-primary">Submit</button>
            </div>
        </div>
    </form>
    <div id="fileregInfoResult" class="mt-4">
        <!-- Results will appear here -->
    </div>
</div>
