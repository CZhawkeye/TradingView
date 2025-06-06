<?php
// Přidáno pro kontrolu sessions
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';
require_once '../includes/mediation_visualizer_functions.php';

// Kontrola, zda je uživatel přihlášen
if (!is_user_logged_in()) {
    echo "Session expired or user not logged in";
    exit;
}

// Získání seznamu souborů
$files = get_mediation_files();
?>

<!-- HTML kód vizualizéru - upravený pro integraci do monitorovací konzole -->
<div class="container-fluid">
    <!-- Popis -->
    <div class="row mb-4">
        <div class="col-12">
            <p>This tool visualizes the relationships between business logic units, CRON jobs, input and output portals in the mediation system.</p>
        </div>
    </div>

    <!-- Výběr souboru -->
    <div class="row mb-4">
        <div class="col-md-6">
            <div class="form-group">
                <label for="jsonFileSelect">Select Mediation System:</label>
                <select class="form-select" id="jsonFileSelect">
                    <option value="">Select a file...</option>
                    <?php foreach ($files as $index => $file): ?>
                        <option value="<?php echo $index; ?>"><?php echo htmlspecialchars($file['name']); ?></option>
                    <?php endforeach; ?>
                </select>
                <?php if (!empty($files)): ?>
                    <div class="form-text mt-1" id="fileDescription"></div>
                <?php else: ?>
                    <div class="alert alert-warning mt-2">No mediation system files configured. Please check the configuration.</div>
                <?php endif; ?>
            </div>
        </div>
    </div>

    <!-- Statistiky -->
    <div class="statistics hidden" id="statistics">
        <div class="stats-title">Mediation System Statistics</div>
        <div class="stats-grid" id="statsGrid">
            <!-- Statistics will be populated by JavaScript -->
        </div>
    </div>

    <!-- Vyhledávání a Business Logic list -->
    <div class="row" id="mediationContent" style="display: none;">
        <div class="col-md-3 mb-4">
            <div class="card">
                <div class="card-header">
                    <input type="text" class="form-control" id="searchInput" placeholder="Search Business Logic, CRON jobs or portals...">
                </div>
                <div class="card-body p-0">
                    <div class="business-logic-list" id="blList">
                        <h5 class="card-title p-3 mb-0 border-bottom">
                            Business Logic
                            <span class="badge bg-primary rounded-pill" id="blCount">0</span>
                        </h5>
                        <div class="bl-list-inner" id="blItems">
                            <!-- Business Logic items will be populated by JavaScript -->
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="col-md-9">
            <div class="business-logic-detail hidden" id="blDetail">
                <!-- Business Logic details will be populated by JavaScript -->
            </div>
        </div>
    </div>
    
    <div id="loadingOverlay" class="hidden">
        <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
        <div id="loadingMessage" class="mt-2">Analyzing mediation system...</div>
    </div>
</div>

<!-- CSS styly s vylepšenou podporou pro tmavý režim -->
<style>
/* Styly pro Mediation Visualizer - přizpůsobené pro monitorovací konzoli */
.business-logic-list {
    max-height: 600px;
    overflow-y: auto;
    background-color: var(--card-bg);
    color: var(--text-color);
}

.bl-list-inner {
    max-height: 500px;
    overflow-y: auto;
}

.bl-item {
    padding: 0.5rem;
    margin: 0.25rem 0;
    background-color: rgba(0, 0, 0, 0.05);
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.bl-item:hover {
    background-color: rgba(0, 0, 0, 0.1);
}

.bl-item.active {
    background-color: var(--button-bg);
    color: var(--button-text);
}

.cron-job {
    border-left: 4px solid #9b59b6;
}

.bl-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.portal-match-indicator {
    font-size: 0.7rem;
    margin-left: 0.5rem;
    color: #e74c3c;
    background-color: rgba(231, 76, 60, 0.2);
    border-radius: 50%;
    width: 18px;
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.cron-indicator {
    font-size: 0.7rem;
    margin-left: 0.5rem;
    color: #9b59b6;
    background-color: rgba(155, 89, 182, 0.2);
    border-radius: 50%;
    width: 18px;
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
}

/* Portal styles */
.portal-item, .operation-item {
    display: flex;
    align-items: center;
    padding: 0.8rem;
    margin: 0.5rem 0;
    border-radius: 6px;
    transition: all 0.2s;
    cursor: pointer;
    color: var(--text-color);
}

.input-portal {
    background-color: rgba(26, 188, 156, 0.1);
    border-left: 4px solid #1abc9c;
}

.input-portal:hover {
    background-color: rgba(26, 188, 156, 0.2);
}

.output-portal {
    background-color: rgba(231, 76, 60, 0.1);
    border-left: 4px solid #e74c3c;
}

.output-portal:hover {
    background-color: rgba(231, 76, 60, 0.2);
}

.error-portal {
    background-color: rgba(243, 156, 18, 0.1);
    border-left: 4px solid #f39c12;
}

.error-portal:hover {
    background-color: rgba(243, 156, 18, 0.2);
}

.portal-icon, .operation-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    margin-right: 0.8rem;
    flex-shrink: 0;
}

.input-icon {
    background-color: #1abc9c;
    color: white;
}

.output-icon {
    background-color: #e74c3c;
    color: white;
}

.error-icon {
    background-color: #f39c12;
    color: white;
}

.operation-icon {
    background-color: #f39c12;
    color: white;
}

.portal-content, .operation-content {
    flex: 1;
}

.portal-name, .operation-name {
    font-weight: bold;
    margin-bottom: 0.2rem;
    color: var(--text-color);
}

.portal-details, .operation-details {
    font-size: 0.85rem;
    color: #666;
}

.source-target {
    font-size: 0.8rem;
    display: flex;
    align-items: center;
    padding: 0.3rem 0.6rem;
    background-color: rgba(0, 0, 0, 0.05);
    border-radius: 4px;
    margin-top: 0.3rem;
    cursor: pointer;
    transition: all 0.2s;
    color: var(--text-color);
}

.source-target:hover {
    background-color: rgba(0, 0, 0, 0.1);
}

.source-target-icon {
    width: 20px;
    height: 20px;
    margin-right: 0.4rem;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    font-size: 0.7rem;
    background-color: rgba(0, 0, 0, 0.1);
}

.navigation-hint {
    display: inline-block;
    background-color: rgba(52, 152, 219, 0.1);
    color: var(--button-bg);
    padding: 0.15rem 0.4rem;
    border-radius: 3px;
    margin-left: 0.5rem;
    font-size: 0.75rem;
}

/* Loading overlay */
#loadingOverlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.7);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    color: white;
}

.hidden {
    display: none !important;
}

/* Statistics */
.statistics {
    background-color: var(--card-bg);
    color: var(--text-color);
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
    margin-bottom: 2rem;
    width: 100%;
}

.stats-title {
    font-size: 1.2rem;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    color: var(--text-color);
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1rem;
}

.stats-card {
    background-color: rgba(0, 0, 0, 0.03);
    border-radius: 6px;
    padding: 1rem;
    text-align: center;
}

.stats-value {
    font-size: 2rem;
    color: var(--button-bg);
    margin-bottom: 0.5rem;
}

.stats-label {
    color: #777;
    font-size: 0.9rem;
}

/* Portal found highlight */
.portal-found {
    animation: pulse 1.5s infinite;
    border-color: #f39c12;
}

@keyframes pulse {
    0% {
        background-color: rgba(243, 156, 18, 0.2);
    }
    50% {
        background-color: rgba(243, 156, 18, 0.4);
    }
    100% {
        background-color: rgba(243, 156, 18, 0.2);
    }
}

/* Output portal gradient */
.output-portal-0 {
    background-color: rgba(231, 76, 60, 0.05);
}
.output-portal-1 {
    background-color: rgba(231, 76, 60, 0.1);
}
.output-portal-2 {
    background-color: rgba(231, 76, 60, 0.15);
}
.output-portal-3 {
    background-color: rgba(231, 76, 60, 0.2);
}
.output-portal-4 {
    background-color: rgba(231, 76, 60, 0.25);
}

/* Portal index badge */
.portal-index-badge {
    display: inline-block;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    font-size: 0.7rem;
    line-height: 20px;
    text-align: center;
    border-radius: 10px;
    background-color: rgba(231, 76, 60, 0.2);
    color: #e74c3c;
    font-weight: bold;
    margin-left: 8px;
}

/* Related BL item */
.related-bl-item {
    display: flex;
    align-items: center;
    padding: 0.8rem;
    margin: 0.5rem 0;
    border-radius: 6px;
    transition: all 0.2s;
    cursor: pointer;
    background-color: rgba(52, 152, 219, 0.1);
    border-left: 4px solid var(--button-bg);
    color: var(--text-color);
}

.related-bl-item:hover {
    background-color: rgba(52, 152, 219, 0.2);
}

.related-bl-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    margin-right: 0.8rem;
    flex-shrink: 0;
    background-color: var(--button-bg);
    color: white;
}

.related-bl-content {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.related-bl-name {
    font-weight: bold;
}

/* Empty state */
.bl-empty-state {
    text-align: center;
    padding: 3rem;
    color: #aaa;
}

.bl-empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
}

/* Dark mode adjustments - rozšířené */
[data-theme="dark"] .statistics {
    background-color: var(--card-bg);
    color: var(--text-color);
    border-color: var(--card-border);
}

[data-theme="dark"] .stats-title {
    border-bottom-color: var(--card-border);
}

[data-theme="dark"] .stats-card {
    background-color: rgba(255, 255, 255, 0.05);
}

[data-theme="dark"] .stats-label {
    color: #adb5bd;
}

[data-theme="dark"] .bl-item {
    background-color: rgba(255, 255, 255, 0.05);
}

[data-theme="dark"] .bl-item:hover {
    background-color: rgba(255, 255, 255, 0.1);
}

[data-theme="dark"] .portal-details, 
[data-theme="dark"] .operation-details {
    color: #adb5bd;
}

[data-theme="dark"] .source-target {
    background-color: rgba(255, 255, 255, 0.05);
}

[data-theme="dark"] .source-target:hover {
    background-color: rgba(255, 255, 255, 0.1);
}

[data-theme="dark"] .portal-item,
[data-theme="dark"] .operation-item {
    border-color: #555;
}

[data-theme="dark"] .input-portal {
    background-color: rgba(26, 188, 156, 0.15);
}

[data-theme="dark"] .output-portal {
    background-color: rgba(231, 76, 60, 0.15);
}

[data-theme="dark"] .error-portal {
    background-color: rgba(243, 156, 18, 0.15);
}

[data-theme="dark"] .card {
    background-color: var(--card-bg);
    border-color: var(--card-border);
}

[data-theme="dark"] .card-header {
    background-color: rgba(255, 255, 255, 0.05);
    border-color: var(--card-border);
}

[data-theme="dark"] .card-body {
    color: var(--text-color);
}

[data-theme="dark"] .form-control {
    background-color: var(--bg-color);
    color: var(--text-color);
    border-color: var(--card-border);
}

[data-theme="dark"] .form-select {
    background-color: var(--bg-color);
    color: var(--text-color);
    border-color: var(--card-border);
}

[data-theme="dark"] .form-text {
    color: #adb5bd;
}

[data-theme="dark"] .navigation-hint {
    background-color: rgba(52, 152, 219, 0.2);
    color: #7dc8ff;
}

[data-theme="dark"] .bl-empty-state {
    color: #adb5bd;
}

[data-theme="dark"] .detail-row {
    color: var(--text-color);
}

[data-theme="dark"] .source-target-icon {
    background-color: rgba(255, 255, 255, 0.15);
}

[data-theme="dark"] .portal-index-badge {
    background-color: rgba(231, 76, 60, 0.3);
    color: #ff8c7a;
}

@media (max-width: 768px) {
    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 576px) {
    .stats-grid {
        grid-template-columns: 1fr;
    }
}
</style>

<!-- JavaScript s inicializací bude poskytnut v dashboard.js -->
