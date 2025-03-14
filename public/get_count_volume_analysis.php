<?php
// Přidáno pro kontrolu sessions
session_start();
require_once '../config/config.php';
require_once '../includes/auth.php';

// Kontrola, zda je uživatel přihlášen
if (!is_user_logged_in()) {
    echo "Session expired or user not logged in";
    exit;
}

// Získání aktuálního data pro výchozí hodnoty
$current_year = date('Y');
$current_month = date('m');
$current_day = date('d');

// Výchozí datum od - první den aktuálního měsíce
$default_start_date = "$current_year-$current_month-01";

// Výchozí datum do - aktuální den
$default_end_date = "$current_year-$current_month-$current_day";
?>

<form id="countVolumeAnalysisForm">
    <div class="row mb-3">
        <div class="col-md-4">
            <label for="ext_sys">External System</label>
            <input type="text" class="form-control" id="ext_sys" name="ext_sys" placeholder="e.g. ZC1CSMSJ" required>
        </div>
        <div class="col-md-4">
            <label for="portal">Portal</label>
            <input type="text" class="form-control" id="portal" name="portal" placeholder="e.g. SMSJ01" required>
        </div>
        <div class="col-md-4">
            <label for="group_by">Group By</label>
            <select class="form-control" id="group_by" name="group_by">
                <option value="day">Day</option>
                <option value="week">Week</option>
                <option value="month">Month</option>
            </select>
        </div>
    </div>
    
    <div class="row mb-3">
        <div class="col-md-4">
            <label for="start_date">From Date</label>
            <input type="date" class="form-control" id="start_date" name="start_date" 
                   value="<?php echo $default_start_date; ?>" required>
        </div>
        <div class="col-md-4">
            <label for="end_date">To Date</label>
            <input type="date" class="form-control" id="end_date" name="end_date" 
                   value="<?php echo $default_end_date; ?>" required>
        </div>
    </div>
    
    <div class="row">
        <div class="col-12">
            <button type="submit" class="btn btn-primary">Submit</button>
        </div>
    </div>
</form>

<div id="loadingIndicator" style="display: none;">
    <div class="d-flex justify-content-center my-5">
        <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
    </div>
    <p class="text-center">Loading chart data...</p>
</div>

<div id="countVolumeAnalysisResult" class="mt-4" style="display: none;">
    <!-- Chart -->
    <div class="chart-container" style="height: 500px;">
        <div id="chartData" style="height: 100%;"></div>
    </div>
    
    <!-- Stats -->
    <div class="row mt-4">
        <div class="col-md-4">
            <div>
                <h6>Average File Count</h6>
                <h3 id="avgFiles">-</h3>
            </div>
        </div>
        <div class="col-md-4">
            <div>
                <h6>Average Size (KB)</h6>
                <h3 id="avgSize">-</h3>
            </div>
        </div>
        <div class="col-md-4">
            <div>
                <h6>Days Analyzed</h6>
                <h3 id="totalDays">-</h3>
            </div>
        </div>
    </div>
</div>
