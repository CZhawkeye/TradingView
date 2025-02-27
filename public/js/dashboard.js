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
