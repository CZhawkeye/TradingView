let selectedServer = '';
let refreshInterval;

function clearContent() {
    document.getElementById('documentation-content').innerHTML = '';
    document.getElementById('command-output').innerHTML = '';
    document.getElementById('monitoring-tool-content').innerHTML = '';
}

function hideAllContent() {
    document.getElementById('server-dashboard').style.display = 'none';
    document.getElementById('documentation-content').style.display = 'none';
    document.getElementById('command-output').style.display = 'none';
    document.getElementById('monitoring-tool-content').style.display = 'none';
}

function updateTitle(newTitle) {
    document.querySelector('h1.h2').textContent = newTitle;
}

function loadDocumentation(docType) {
    console.log('Načítám dokumentaci pro:', docType);

    clearContent();
    hideAllContent();

    const documentationContent = document.getElementById('documentation-content');

    updateTitle('Documentation - ' + (docType === 'howto' ? 'Operation tips' : 'CBLREP ' + docType.replace('cblrep_', ' ')));

    documentationContent.style.display = 'block';

    let path = documentationPaths[docType];

    if (!path) {
        console.error('Cesta k dokumentaci není definována pro:', docType);
        documentationContent.innerHTML = '<div class="alert alert-danger">Chyba: Cesta k dokumentaci není definována.</div>';
        return;
    }

    fetch(path)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(data => {
            documentationContent.innerHTML = data;
        })
        .catch(error => {
            console.error('Chyba při načítání dokumentace:', error);
            documentationContent.innerHTML = `<div class="alert alert-danger">
                Chyba při načítání dokumentace: ${error.message}<br>
                Cesta k souboru: ${path}
            </div>`;
        });
}

function loadMonitoringTool(tool) {
    console.log('Loading monitoring tool:', tool);
    clearContent();
    hideAllContent();
    stopRefresh();

    const contentDiv = document.getElementById('monitoring-tool-content');

    if (tool === 'ito_logs') {
        updateTitle('Monitoring - ITO Logs');

        const refreshControlsDiv = document.createElement('div');
        refreshControlsDiv.className = 'refresh-controls';
        refreshControlsDiv.innerHTML = `
            <label for="refresh-rate">Refresh rate (minutes):</label>
            <input type="number" id="refresh-rate" min="0" max="10" value="5">
            <button onclick="setRefreshRate()" class="control-btn">Set</button>
            <button id="stop-refresh" onclick="toggleRefresh()" class="control-btn">Start</button>
        `;
        contentDiv.appendChild(refreshControlsDiv);

        const logsContainer = document.createElement('div');
        logsContainer.id = 'logs-container';
        contentDiv.appendChild(logsContainer);

        fetchITOLogs();
    } else if (tool === 'portal_info') {
        updateTitle('Monitoring Tools - Portal Information');
        fetch('get_portal_info.php')
            .then(response => response.text())
            .then(data => {
                contentDiv.innerHTML = data;
                setupPortalInfoForm();
            })
            .catch(error => {
                console.error('Error loading portal information:', error);
                contentDiv.innerHTML = 'Error loading portal information.';
            });
    } else if (tool === 'filereg_info') {
        console.log('Loading monitoring tool:', tool);
        updateTitle('Monitoring Tools - File registry Information');
        fetch('get_filereg_info.php')
            .then(response => response.text())
            .then(data => {
                contentDiv.innerHTML = data;
                setupFileregInfoForm();
            })
            .catch(error => {
                console.error('Error loading file registry information:', error);
                contentDiv.innerHTML = 'Error loading file registry information.';
            });
    } else if (tool === 'count_volume_analysis') {
        updateTitle('Monitoring Tools - Count and Volume Analysis');
        
        try {
            fetch('get_count_volume_analysis.php')
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    return response.text();
                })
                .then(data => {
                    contentDiv.innerHTML = data;
                    console.log('Count and Volume Analysis loaded, setting up form...');
                    setupCountVolumeAnalysisForm();
                })
                .catch(error => {
                    console.error('Error loading count and volume analysis:', error);
                    contentDiv.innerHTML = '<div class="alert alert-danger">Error loading Count and Volume Analysis tool: ' + error.message + '</div>';
                });
        } catch (error) {
            console.error('Exception in loadMonitoringTool:', error);
            contentDiv.innerHTML = '<div class="alert alert-danger">An unexpected error occurred</div>';
        }
    }

    contentDiv.style.display = 'block';
}

function setRefreshRate() {
    const rate = parseInt(document.getElementById('refresh-rate').value);
    clearInterval(refreshInterval);
    if (rate > 0) {
        refreshInterval = setInterval(fetchITOLogs, rate * 60 * 1000);
        document.getElementById('stop-refresh').textContent = 'Stop';
    } else {
        document.getElementById('stop-refresh').textContent = 'Start';
    }
}

function stopRefresh() {
    clearInterval(refreshInterval);
    if (document.getElementById('stop-refresh')) {
        document.getElementById('stop-refresh').textContent = 'Start';
    }
}

function toggleRefresh() {
    if (refreshInterval) {
        stopRefresh();
    } else {
        setRefreshRate();
    }
}

function clearAllLogs() {
    const logsContainer = document.getElementById('logs-container');
    if (logsContainer) {
        logsContainer.innerHTML = '';
    }
}

function fetchITOLogs() {
    clearAllLogs();
    const timestamp = new Date().getTime();
    fetch(`get_ito_logs.php?t=${timestamp}`)
        .then(response => response.json())
        .then(data => {
            console.log('Received ITO logs data:', data);
            const logsContainer = document.getElementById('logs-container');

            Object.entries(data).forEach(([server, log]) => {
                const serverDiv = document.createElement('div');
                serverDiv.className = 'server-log-box';
                serverDiv.id = `log-container-${server}`;
                
                let logContent = typeof log === 'string' ? log : JSON.stringify(log, null, 2);
                let logLines = logContent.split('\n');
                let highlightedLogContent = logLines.map((line, index) => {
                    if (index >= logLines.length - 5) {
                        return `<div class="new-log-entry">${escapeHtml(line)}</div>`;
                    }
                    return escapeHtml(line);
                }).join('\n');
                
                serverDiv.innerHTML = `
                    <h3>${server} <button onclick="toggleLog(this)" class="toggle-log-btn"><i class="fas fa-eye-slash"></i> <span>Hide</span></button></h3>
                    <pre class="log-content">${highlightedLogContent}</pre>
                `;
                logsContainer.appendChild(serverDiv);

                // Scroll to bottom after a short delay to ensure content is rendered
                setTimeout(() => {
                    const logContentElement = serverDiv.querySelector('.log-content');
                    logContentElement.scrollTop = logContentElement.scrollHeight;
                }, 100);
            });
        })
        .catch(error => {
            console.error('Error fetching ITO logs:', error);
            const logsContainer = document.getElementById('logs-container');
            logsContainer.innerHTML = 'Error fetching ITO logs.';
        });
}

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

function toggleLog(button) {
    const logContent = button.closest('.server-log-box').querySelector('.log-content');
    const buttonText = button.querySelector('span');
    const buttonIcon = button.querySelector('i');
    if (logContent.style.display === 'none') {
        logContent.style.display = 'block';
        buttonText.textContent = 'Hide';
        buttonIcon.className = 'fas fa-eye-slash';
    } else {
        logContent.style.display = 'none';
        buttonText.textContent = 'Show';
        buttonIcon.className = 'fas fa-eye';
    }
}

function setupPortalInfoForm() {
    const form = document.getElementById('portalInfoForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);

            fetch('execute_portal_info.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.text())
            .then(data => {
                document.getElementById('portalInfoResult').innerHTML = `<pre>${data}</pre>`;
            })
            .catch(error => {
                console.error('Error:', error);
                document.getElementById('portalInfoResult').innerHTML = 'An error occurred while fetching the data.';
            });
        });
    }
}

function setupFileregInfoForm() {
    const form = document.getElementById('fileregInfoForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(this);

            fetch('execute_filereg_info.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.text())
            .then(data => {
                document.getElementById('fileregInfoResult').innerHTML = `<pre>${data}</pre>`;
            })
            .catch(error => {
                console.error('Error:', error);
                document.getElementById('fileregInfoResult').innerHTML = 'An error occurred while fetching the data.';
            });
        });
    }
}

/**
 * Bezpečné získání hodnoty z DOM elementu
 * @param {string} id - ID elementu
 * @param {string} defaultValue - Výchozí hodnota, pokud element neexistuje
 * @return {string} Hodnota elementu nebo výchozí hodnota
 */
function safeGetElementValue(id, defaultValue = '') {
    const element = document.getElementById(id);
    return element ? element.value : defaultValue;
}

/**
 * Bezpečné nastavení vlastnosti elementu
 * @param {string} id - ID elementu
 * @param {string} property - Název vlastnosti
 * @param {any} value - Hodnota k nastavení
 * @return {boolean} True pokud se operace zdařila, jinak false
 */
function safeSetElementProperty(id, property, value) {
    const element = document.getElementById(id);
    if (element) {
        try {
            element[property] = value;
            return true;
        } catch (e) {
            console.error(`Error setting ${property} on element #${id}:`, e);
            return false;
        }
    }
    return false;
}

/**
 * Funkce pro zobrazení chyby grafu
 * @param {string} message - Chybová zpráva
 */
function showChartError(message) {
    console.error('Chart error:', message);
    
    const chartData = document.getElementById('chartData');
    if (chartData) {
        chartData.innerHTML = `<div class="alert alert-danger">${message}</div>`;
    }
    
    const resultDiv = document.getElementById('countVolumeAnalysisResult');
    if (resultDiv) {
        resultDiv.style.display = 'block';
    }
    
    // Reset statistik
    safeSetElementProperty('avgFiles', 'textContent', '-');
    safeSetElementProperty('avgSize', 'textContent', '-');
    safeSetElementProperty('totalDays', 'textContent', '-');
}

/**
 * Funkce pro vykreslení grafu s ošetřením chyb
 * @param {Object} chartData - Data pro vykreslení grafu
 */
function renderChart(chartData) {
    try {
        if (!chartData || !chartData.labels || !chartData.file_count || !chartData.kb_size) {
            throw new Error('Invalid chart data format');
        }
        
        const chartDiv = document.getElementById('chartData');
        if (!chartDiv) {
            throw new Error('Chart container element not found');
        }
        
        chartDiv.innerHTML = '<canvas id="trendChart" width="100%" height="100%"></canvas>';
        
        const ctx = document.getElementById('trendChart');
        if (!ctx) {
            throw new Error('Canvas element not found after creation');
        }
        
        // Kontrola, zda je Chart definován
        if (typeof Chart === 'undefined') {
            throw new Error('Chart.js library is not loaded');
        }
        
        // Vytvoření grafu
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.labels,
                datasets: [
                    {
                        label: 'Počet souborů',
                        data: chartData.file_count,
                        backgroundColor: 'rgba(153, 102, 255, 0.6)',
                        borderColor: 'rgba(153, 102, 255, 1)',
                        borderWidth: 1,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Velikost (KB)',
                        data: chartData.kb_size,
                        backgroundColor: 'rgba(75, 192, 192, 0.6)',
                        borderColor: 'rgba(75, 192, 192, 1)',
                        borderWidth: 1,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                scales: {
                    x: {
                        ticks: {
                            maxRotation: 45,
                            minRotation: 45,
                            autoSkip: true,
                            maxTicksLimit: 20
                        },
                        title: {
                            display: true,
                            text: 'Datum'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Počet souborů'
                        },
                        beginAtZero: true
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Velikost (KB)'
                        },
                        beginAtZero: true,
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                label += context.parsed.y;
                                if (context.dataset.label === 'Velikost (KB)') {
                                    label += ' KB';
                                }
                                return label;
                            }
                        }
                    },
                    legend: {
                        position: 'top'
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error rendering chart:', error);
        showChartError('Failed to render chart: ' + error.message);
    }
}

/**
 * Funkce pro nastavení formuláře Count and Volume Analysis
 */
function setupCountVolumeAnalysisForm() {
    console.log('Setting up Count and Volume Analysis form...');
    
    try {
        // Bezpečné získání DOM elementů
        const form = document.getElementById('countVolumeAnalysisForm');
        const resultDiv = document.getElementById('countVolumeAnalysisResult');
        const loadingIndicator = document.getElementById('loadingIndicator');
        const resetBtn = document.getElementById('resetFormBtn');
        const toggleFullscreenBtn = document.getElementById('toggleFullscreenBtn');
        
        // Kontrola, zda form existuje
        if (!form) {
            console.error('Form element not found');
            return;
        }
        
        // Nastavení event listeneru pro formulář
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            try {
                // Kontrola existence potřebných DOM elementů
                if (!resultDiv || !loadingIndicator) {
                    throw new Error('Required DOM elements not found');
                }
                
                // Skrýt předchozí výsledky a zobrazit indikátor načítání
                resultDiv.style.display = 'none';
                loadingIndicator.style.display = 'block';
                
                // Získání hodnot z formuláře s ošetřením neexistujících elementů
                const ext_sys = safeGetElementValue('ext_sys');
                const portal = safeGetElementValue('portal');
                const start_date = safeGetElementValue('start_date');
                const end_date = safeGetElementValue('end_date');
                const group_by = safeGetElementValue('group_by', 'day');
                
                // Validace vstupů
                if (!ext_sys || !portal || !start_date || !end_date) {
                    throw new Error('Please fill in all required fields');
                }
                
                // Aktualizace nadpisu
                safeSetElementProperty('chartTitle', 'textContent', 
                    `${ext_sys}/${portal} Analysis (${start_date} to ${end_date})`);
                
                // Vytvoření URL pro Flask API
                const apiUrl = `execute_count_volume_analysis.php?ext_sys=${encodeURIComponent(ext_sys)}&portal=${encodeURIComponent(portal)}&start_date=${encodeURIComponent(start_date)}&end_date=${encodeURIComponent(end_date)}&group_by=${encodeURIComponent(group_by)}`;
                
                // Načtení dat
                fetch(apiUrl)
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.json();
                    })
                    .then(data => {
                        // Skrýt indikátor načítání
                        if (loadingIndicator) {
                            loadingIndicator.style.display = 'none';
                        }
                        
                        if (!data || !data.success) {
                            showChartError(data && data.error ? data.error : 'Unknown error occurred');
                            return;
                        }
                        
                        // Kontrola struktury dat
                        if (!data.stats || !data.chart_data) {
                            showChartError('Invalid data received from server');
                            return;
                        }
                        
                        // Zobrazení výsledku
                        if (resultDiv) {
                            resultDiv.style.display = 'block';
                        }
                        
                        // Aktualizace statistik
                        safeSetElementProperty('avgFiles', 'textContent', data.stats.avg_files);
                        safeSetElementProperty('avgSize', 'textContent', data.stats.avg_size);
                        safeSetElementProperty('totalDays', 'textContent', data.stats.total_days);
                        
                        // Vykreslení grafu
                        renderChart(data.chart_data);
                    })
                    .catch(error => {
                        if (loadingIndicator) {
                            loadingIndicator.style.display = 'none';
                        }
                        showChartError('Error communicating with the server: ' + error.message);
                    });
            } catch (error) {
                if (loadingIndicator) {
                    loadingIndicator.style.display = 'none';
                }
                showChartError('Error processing form: ' + error.message);
            }
        });
        
        // Reset formuláře
        if (resetBtn && form && resultDiv) {
            resetBtn.addEventListener('click', function() {
                try {
                    form.reset();
                    resultDiv.style.display = 'none';
                } catch (error) {
                    console.error('Error resetting form:', error);
                }
            });
        }
        
        // Přepínání na celou obrazovku
        if (toggleFullscreenBtn) {
            // Kontrola podpory Fullscreen API
            const fullScreenSupported = document.documentElement.requestFullscreen || 
                                        document.documentElement.mozRequestFullScreen || 
                                        document.documentElement.webkitRequestFullscreen || 
                                        document.documentElement.msRequestFullscreen;
            
            if (!fullScreenSupported) {
                console.warn('Fullscreen API not supported in this browser');
                // Skrýt tlačítko, pokud prohlížeč nepodporuje fullscreen
                toggleFullscreenBtn.style.display = 'none';
                return;
            }
            
            toggleFullscreenBtn.addEventListener('click', function() {
                try {
                    const chartContainer = document.querySelector('.chart-container');
                    if (!chartContainer) {
                        throw new Error('Chart container not found');
                    }
                    
                    if (!document.fullscreenElement && 
                        !document.mozFullScreenElement && 
                        !document.webkitFullscreenElement && 
                        !document.msFullscreenElement) {
                        // Přepnutí do fullscreen režimu s ošetřením různých prohlížečů
                        if (chartContainer.requestFullscreen) {
                            chartContainer.requestFullscreen();
                        } else if (chartContainer.mozRequestFullScreen) { // Firefox
                            chartContainer.mozRequestFullScreen();
                        } else if (chartContainer.webkitRequestFullscreen) { // Chrome, Safari, Opera
                            chartContainer.webkitRequestFullscreen();
                        } else if (chartContainer.msRequestFullscreen) { // IE/Edge
                            chartContainer.msRequestFullscreen();
                        }
                        toggleFullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
                    } else {
                        // Ukončení fullscreen režimu
                        if (document.exitFullscreen) {
                            document.exitFullscreen();
                        } else if (document.mozCancelFullScreen) {
                            document.mozCancelFullScreen();
                        } else if (document.webkitExitFullscreen) {
                            document.webkitExitFullscreen();
                        } else if (document.msExitFullscreen) {
                            document.msExitFullscreen();
                        }
                        toggleFullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
                    }
                } catch (error) {
                    console.error('Error toggling fullscreen:', error);
                }
            });
            
            // Přidání event listeneru pro změnu fullscreen stavu
            document.addEventListener('fullscreenchange', updateFullscreenButtonIcon);
            document.addEventListener('mozfullscreenchange', updateFullscreenButtonIcon);
            document.addEventListener('webkitfullscreenchange', updateFullscreenButtonIcon);
            document.addEventListener('MSFullscreenChange', updateFullscreenButtonIcon);
            
            function updateFullscreenButtonIcon() {
                if (document.fullscreenElement || 
                    document.mozFullScreenElement || 
                    document.webkitFullscreenElement || 
                    document.msFullscreenElement) {
                    toggleFullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
                } else {
                    toggleFullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
                }
            }
        }
        
        console.log('Count and Volume Analysis form setup complete');
    } catch (error) {
        console.error('Error in setupCountVolumeAnalysisForm:', error);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const serverLinks = document.querySelectorAll('.server-link');
    const currentServerSpan = document.getElementById('current-server');
    const serverDashboard = document.getElementById('server-dashboard');
    const commandOutput = document.getElementById('command-output');

    function loadServerDashboard(server) {
        console.log("Loading dashboard for server:", server);

        selectedServer = server;

        clearContent();
        hideAllContent();

        fetch(`get_server_buttons.php?server=${server}`)
            .then(response => response.text())
            .then(data => {
                serverDashboard.innerHTML = data;
                currentServerSpan.textContent = server;

                updateTitle('Dashboard - ' + server);

                serverDashboard.style.display = 'grid';
                commandOutput.style.display = 'block';
            })
            .catch(error => {
                console.error('Error loading server dashboard:', error);
                serverDashboard.innerHTML = 'Error loading server dashboard.';
            });
    }

    serverLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            stopRefresh();
            const server = this.getAttribute('data-server');
            loadServerDashboard(server);
        });
    });

    document.querySelectorAll('#sidebar a').forEach(link => {
        link.addEventListener('click', stopRefresh);
    });

    window.sendCommand = function(cmd_id, label) {
        if (!selectedServer) {
            console.error('Žádný server nebyl vybrán.');
            return;
        }

        console.log(`Odesílám příkaz ${cmd_id} na server ${selectedServer}`);

        clearContent();

        const formData = new FormData();
        formData.append('server', selectedServer);
        formData.append('cmd_id', cmd_id);
        formData.append('label', label);

        fetch('../includes/execute-command.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error('Chyba při provádění příkazu:', data.error);
                commandOutput.innerHTML = `
                    <div class="command-label">${data.label}</div>
                    <div class="alert alert-danger">Chyba: ${data.error}</div>
                `;
            } else {
                console.log('Výstup příkazu:', data.output);
                commandOutput.innerHTML = `
                    <div class="command-label">${data.label}</div>
                    <div class="server-response">Server response:</div>
                    <pre>${data.output}</pre>
                `;
            }

            commandOutput.style.display = 'block';
        })
        .catch(error => {
            console.error('Chyba při odesílání příkazu:', error);
            commandOutput.innerHTML = `
                <div class="command-label">${label}</div>
                <div class="alert alert-danger">Chyba při odesílání příkazu: ${error.message}</div>
            `;
            commandOutput.style.display = 'block';
        });
    }

    // Načtení výchozího serveru při načtení stránky
    const defaultServer = currentServerSpan.textContent;
    loadServerDashboard(defaultServer);

    // Přepínač tématu
    const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
    const currentTheme = localStorage.getItem('theme');

    if (currentTheme) {
        document.documentElement.setAttribute('data-theme', currentTheme);
        if (currentTheme === 'dark') {
            toggleSwitch.checked = true;
        }
    }

    function switchTheme(e) {
        if (e.target.checked) {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        }
    }

    toggleSwitch.addEventListener('change', switchTheme, false);
});
