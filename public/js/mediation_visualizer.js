/**
 * Mediation Visualizer - JavaScript
 * Tento soubor obsahuje kód pro vizualizaci mediačního systému
 */

// Funkce pro inicializaci vizualizéru, která bude volána z dashboard.js
function initMediationVisualizer() {
    console.log('[Visualizer] Initializing...');
    
    // Globální proměnné
    let jsonData = null;
    let history = [];
    let currentBL = null;
    let searchTimeout = null;
    let businessLogicIndex = {}; // Pro rychlé vyhledávání Business Logic podle názvu
    let connectionMap = {
        inputToOutput: {}, // Které vstupní portály odpovídají výstupním portálům
        outputToInput: {}, // Které výstupní portály odpovídají vstupním portálům
        businessLogicMap: {} // Mapa vztahů mezi Business Logics
    };
    
    // Statistiky
    let statistics = {
        totalBusinessLogics: 0,
        totalCronJobs: 0,
        totalInputPortals: 0,
        totalOutputPortals: 0,
        totalOperations: 0,
        totalConnections: 0
    };

    // DOM elementy
    const jsonFileSelect = document.getElementById('jsonFileSelect');
    const blItems = document.getElementById('blItems');
    const blDetail = document.getElementById('blDetail');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingMessage = document.getElementById('loadingMessage');
    const searchInput = document.getElementById('searchInput');
    const blCount = document.getElementById('blCount');
    const statistics_div = document.getElementById('statistics');
    const mediationContent = document.getElementById('mediationContent');
    const statsGrid = document.getElementById('statsGrid');
    const fileDescription = document.getElementById('fileDescription');
    
    // Kontrola, zda byly nalezeny všechny potřebné elementy
    if (!jsonFileSelect) {
        console.error('[Visualizer] Element jsonFileSelect not found!');
        return;
    }
    
    console.log('[Visualizer] DOM elements found');

    // Zobrazení popisu vybraného souboru
    jsonFileSelect.addEventListener('change', function() {
        const selectedIndex = this.value;
        console.log('[Visualizer] File selection changed:', selectedIndex);
        
        // Aktualizace popisu souboru
        if (fileDescription) {
            if (selectedIndex !== '') {
                fetch(`get_file_description.php?file_index=${selectedIndex}`)
                    .then(response => response.json())
                    .then(data => {
                        if (data && data.description) {
                            fileDescription.textContent = data.description;
                        } else {
                            fileDescription.textContent = '';
                        }
                    })
                    .catch(error => {
                        console.error('[Visualizer] Error fetching file description:', error);
                        fileDescription.textContent = '';
                    });
            } else {
                fileDescription.textContent = '';
            }
        }
        
        if (selectedIndex !== '') {
            loadJsonFile(selectedIndex);
        } else {
            resetVisualizer();
        }
    });

    // Funkce pro načtení JSON souboru
    function loadJsonFile(fileIndex) {
        showLoading('Loading JSON file...');
        
        // Resetování proměnných
        jsonData = null;
        history = [];
        currentBL = null;
        businessLogicIndex = {};
        connectionMap = {
            inputToOutput: {},
            outputToInput: {},
            businessLogicMap: {}
        };
        
        console.log(`[Visualizer] Loading JSON file with index: ${fileIndex}`);
        
        fetch(`load_mediation_json.php?file_index=${fileIndex}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('[Visualizer] JSON data received, length:', data ? (Array.isArray(data) ? data.length : 'object') : 'null');
                if (data && data.error) {
                    throw new Error(data.error);
                }
                processJsonData(data);
            })
            .catch(error => {
                hideLoading();
                console.error('[Visualizer] Error loading JSON file:', error);
                showError(`Error loading JSON file: ${error.message}`);
            });
    }

    // Funkce pro zpracování načtených JSON dat
    function processJsonData(data) {
        loadingMessage.textContent = "Analyzing JSON structure...";
        
        console.log('[Visualizer] Processing JSON data...');
        
        try {
            // Check if it's an array
            if (!Array.isArray(data)) {
                console.log('[Visualizer] Data is not an array, checking if it can be converted');
                if (typeof data === 'object' && data !== null) {
                    // Try to convert object to array if it has numeric keys
                    let keys = Object.keys(data);
                    if (keys.every(key => !isNaN(parseInt(key)))) {
                        console.log('[Visualizer] Converting object to array');
                        data = Object.values(data);
                    } else {
                        throw new Error('JSON file does not contain an array of Business Logic or CRON jobs.');
                    }
                } else {
                    throw new Error('JSON file does not contain an array of Business Logic or CRON jobs.');
                }
            }
            
            console.log(`[Visualizer] Found ${data.length} items in JSON data`);
            
            if (data.length > 0) {
                // Analyze JSON structure
                jsonData = analyzeJsonStructure(data);
                
                // Display Business Logic list
                renderBusinessLogicList();
                
                // Show content
                console.log('[Visualizer] Showing content');
                mediationContent.style.display = 'flex';
                statistics_div.classList.remove('hidden');
                
                // Select first item as default
                if (jsonData && jsonData.length > 0) {
                    const firstItem = jsonData[0];
                    console.log('[Visualizer] Selecting first item');
                    if (firstItem && firstItem.jobType === "CRON") {
                        displayCronJob(firstItem);
                    } else if (firstItem && firstItem.businessLogicName) {
                        displayBusinessLogic(firstItem.businessLogicName);
                    }
                }
                
                hideLoading();
            } else {
                throw new Error('JSON file does not contain any Business Logic or CRON jobs.');
            }
        } catch (err) {
            console.error('[Visualizer] Error processing JSON:', err);
            hideLoading();
            showError(`Error processing JSON: ${err.message}`);
        }
    }

    // Funkce pro zobrazení načítacího překryvu
    function showLoading(message) {
        loadingMessage.textContent = message || "Processing...";
        loadingOverlay.classList.remove('hidden');
    }

    // Funkce pro skrytí načítacího překryvu
    function hideLoading() {
        loadingOverlay.classList.add('hidden');
    }

    // Funkce pro zobrazení chyby
    function showError(message) {
        alert(message);
        console.error('[Visualizer] Error: ' + message);
    }

    // Funkce pro resetování vizualizéru
    function resetVisualizer() {
        jsonData = null;
        history = [];
        currentBL = null;
        businessLogicIndex = {};
        connectionMap = {
            inputToOutput: {},
            outputToInput: {},
            businessLogicMap: {}
        };
        
        blItems.innerHTML = '';
        blDetail.classList.add('hidden');
        statistics_div.classList.add('hidden');
        mediationContent.style.display = 'none';
    }

    // Definice funkce findPortalInView
    function findPortalInView(searchText) {
        if (!searchText || !currentBL) return;
        
        const searchLower = searchText.toLowerCase();
        let foundElement = null;
        
        // Search in input portals
        document.querySelectorAll('.input-portal').forEach(el => {
            const portalName = el.getAttribute('data-portal-name');
            if (portalName && portalName.toLowerCase().includes(searchLower)) {
                foundElement = el;
            }
        });
        
        // Search in output portals if not found
        if (!foundElement) {
            document.querySelectorAll('.output-portal').forEach(el => {
                const portalName = el.getAttribute('data-portal-name');
                if (portalName && portalName.toLowerCase().includes(searchLower)) {
                    foundElement = el;
                }
            });
        }
        
        // Search in error portals if not found
        if (!foundElement) {
            document.querySelectorAll('.error-portal').forEach(el => {
                const portalName = el.getAttribute('data-portal-name');
                if (portalName && portalName.toLowerCase().includes(searchLower)) {
                    foundElement = el;
                }
            });
        }
        
        // Highlight the found element
        if (foundElement) {
            // Remove existing highlights
            document.querySelectorAll('.portal-found').forEach(el => {
                el.classList.remove('portal-found');
            });
            
            // Add highlight class
            foundElement.classList.add('portal-found');
            
            // Scroll to element
            foundElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    // Event listener pro vyhledávání
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            searchTimeout = setTimeout(function() {
                renderBusinessLogicList(query);
                
                // If we're on a BL detail view, also try to find the portal in the current view
                if (query && !blDetail.classList.contains('hidden')) {
                    findPortalInView(query);
                }
            }, 300);
        });
    }

    // Funkce pro analýzu JSON struktury
    function analyzeJsonStructure(data) {
        // Reset statistics
        statistics = {
            totalBusinessLogics: 0,
            totalCronJobs: 0,
            totalInputPortals: 0,
            totalOutputPortals: 0,
            totalOperations: 0,
            totalConnections: 0
        };
        
        // Reset connection maps
        connectionMap = {
            inputToOutput: {},
            outputToInput: {},
            businessLogicMap: {}
        };
        
        // Create Business Logic index for quick lookup
        businessLogicIndex = {};
        
        // First pass: analyze all Business Logic units and CRON jobs
        for (let i = 0; i < data.length; i++) {
            const item = data[i];
            const isCronJob = item.jobType === "CRON";
            
            // Count by type
            if (isCronJob) {
                statistics.totalCronJobs++;
                businessLogicIndex[item.jobName] = item;
            } else if (item.businessLogicName) {
                statistics.totalBusinessLogics++;
                businessLogicIndex[item.businessLogicName] = item;
            } else {
                continue; // Skip invalid items
            }
            
            // Initialize connections for this item
            const itemId = isCronJob ? item.jobName : item.businessLogicName;
            if (itemId) {
                connectionMap.businessLogicMap[itemId] = {
                    previous: {},
                    next: {}
                };
            }
            
            // Count portals and operations
            if (item.inputPortals) {
                statistics.totalInputPortals += item.inputPortals.length;
                
                // Analyze input portals
                for (let j = 0; j < item.inputPortals.length; j++) {
                    const inputPortal = item.inputPortals[j];
                    
                    // Check sourceFrom connections
                    if (inputPortal.sourceFrom && inputPortal.sourceFrom.length > 0) {
                        for (let k = 0; k < inputPortal.sourceFrom.length; k++) {
                            const source = inputPortal.sourceFrom[k];
                            
                            if (!source.businessLogicName || !source.outputPortal) continue;
                            
                            // Create connection between input and output portal
                            const key = `${source.businessLogicName}|||${source.outputPortal}`;
                            connectionMap.outputToInput[key] = connectionMap.outputToInput[key] || [];
                            
                            const inputPortalName = inputPortal.portalName || `Input: ${inputPortal.targetPath}`;
                            connectionMap.outputToInput[key].push({
                                businessLogicName: isCronJob ? item.jobName : item.businessLogicName,
                                inputPortal: inputPortalName
                            });
                            
                            // Connection between Business Logics/CRON jobs
                            const itemId = isCronJob ? item.jobName : item.businessLogicName;
                            if (itemId && connectionMap.businessLogicMap[itemId]) {
                                connectionMap.businessLogicMap[itemId].previous[source.businessLogicName] = true;
                            }
                            
                            statistics.totalConnections++;
                        }
                    }
                }
            }
            
            if (item.outputPortals) {
                statistics.totalOutputPortals += item.outputPortals.length;
                
                // Analyze output portals
                for (let j = 0; j < item.outputPortals.length; j++) {
                    const outputPortal = item.outputPortals[j];
                    
                    // Check targetTo connections
                    if (outputPortal.targetTo && outputPortal.targetTo.length > 0) {
                        for (let k = 0; k < outputPortal.targetTo.length; k++) {
                            const target = outputPortal.targetTo[k];
                            
                            if (!target.businessLogicName || !target.inputPortal) continue;
                            
                            // Create connection between output and input portal
                            const itemId = isCronJob ? item.jobName : item.businessLogicName;
                            if (!itemId) continue;
                            
                            const outputPortalName = outputPortal.portalName || `Output: ${outputPortal.targetPath}`;
                            const key = `${itemId}|||${outputPortalName}`;
                            connectionMap.inputToOutput[key] = connectionMap.inputToOutput[key] || [];
                            connectionMap.inputToOutput[key].push({
                                businessLogicName: target.businessLogicName,
                                inputPortal: target.inputPortal,
                                filePattern: target.filePattern
                            });
                            
                            // Connection between Business Logics/CRON jobs
                            if (connectionMap.businessLogicMap[itemId]) {
                                connectionMap.businessLogicMap[itemId].next[target.businessLogicName] = true;
                            }
                            
                            statistics.totalConnections++;
                        }
                    }
                }
            }
            
            if (item.operations) {
                statistics.totalOperations += item.operations.length;
            }
            
            // Handle explicit next/previous connections in CRON jobs
            if (isCronJob) {
                // Next Business Logic units
                if (item.nextBusinessLogics && Array.isArray(item.nextBusinessLogics)) {
                    for (let j = 0; j < item.nextBusinessLogics.length; j++) {
                        const nextBL = item.nextBusinessLogics[j];
                        if (typeof nextBL === 'string' && item.jobName && connectionMap.businessLogicMap[item.jobName]) {
                            connectionMap.businessLogicMap[item.jobName].next[nextBL] = true;
                            statistics.totalConnections++;
                        }
                    }
                }
                
                // Previous Business Logic units
                if (item.previousBusinessLogics && Array.isArray(item.previousBusinessLogics)) {
                    for (let j = 0; j < item.previousBusinessLogics.length; j++) {
                        const prevBL = item.previousBusinessLogics[j];
                        if (typeof prevBL === 'string' && item.jobName && connectionMap.businessLogicMap[item.jobName]) {
                            connectionMap.businessLogicMap[item.jobName].previous[prevBL] = true;
                            statistics.totalConnections++;
                        }
                    }
                }
            }
            // Handle explicit links for regular Business Logic
            else {
                // Analyze explicit nextBusinessLogics and previousBusinessLogics
                if (item.nextBusinessLogics) {
                    for (let j = 0; j < item.nextBusinessLogics.length; j++) {
                        const nextBL = item.nextBusinessLogics[j];
                        if (nextBL.businessLogicName && connectionMap.businessLogicMap[item.businessLogicName]) {
                            connectionMap.businessLogicMap[item.businessLogicName].next[nextBL.businessLogicName] = true;
                        }
                    }
                }
                
                if (item.previousBusinessLogics) {
                    for (let j = 0; j < item.previousBusinessLogics.length; j++) {
                        const prevBL = item.previousBusinessLogics[j];
                        if (prevBL.businessLogicName && connectionMap.businessLogicMap[item.businessLogicName]) {
                            connectionMap.businessLogicMap[item.businessLogicName].previous[prevBL.businessLogicName] = true;
                        }
                    }
                }
            }
        }
        
        // Update loading message
        loadingMessage.textContent = "Analyzing connections between components...";
        
        // Second pass: find additional connections based on file paths and patterns
        for (let i = 0; i < data.length; i++) {
            const item = data[i];
            const isCronJob = item.jobType === "CRON";
            const itemName = isCronJob ? item.jobName : item.businessLogicName;
            
            if (!itemName) continue; // Skip invalid items
            
            // Check input portals
            if (item.inputPortals) {
                for (let j = 0; j < item.inputPortals.length; j++) {
                    const inputPortal = item.inputPortals[j];
                    
                    // If inputPortal doesn't have sourceFrom, look for potential source output portals
                    if (!inputPortal.sourceFrom || inputPortal.sourceFrom.length === 0) {
                        // Create empty array for sourceFrom
                        inputPortal.sourceFrom = inputPortal.sourceFrom || [];
                        
                        // Find output portals with the same path and file pattern
                        for (let k = 0; k < data.length; k++) {
                            const sourceItem = data[k];
                            const sourceIsCronJob = sourceItem.jobType === "CRON";
                            const sourceName = sourceIsCronJob ? sourceItem.jobName : sourceItem.businessLogicName;
                            
                            if (!sourceName || sourceName === itemName) continue;
                            
                            if (sourceItem.outputPortals) {
                                for (let l = 0; l < sourceItem.outputPortals.length; l++) {
                                    const outputPortal = sourceItem.outputPortals[l];
                                    
                                    if (outputPortal.targetPath === inputPortal.targetPath && 
                                        (!inputPortal.fnameText1 || !outputPortal.targetTo || 
                                         !Array.isArray(outputPortal.targetTo) || 
                                         outputPortal.targetTo.some(function(t) { 
                                             return t.filePattern === inputPortal.fnameText1; 
                                         }))) {
                                        
                                        // Add source to inputPortal.sourceFrom
                                        const outputPortalName = outputPortal.portalName || `Output: ${outputPortal.targetPath}`;
                                        
                                        // Check if source already exists
                                        let sourceAlreadyExists = false;
                                        for (let m = 0; m < inputPortal.sourceFrom.length; m++) {
                                            const s = inputPortal.sourceFrom[m];
                                            if (s.businessLogicName === sourceName && s.outputPortal === outputPortalName) {
                                                sourceAlreadyExists = true;
                                                break;
                                            }
                                        }
                                        
                                        if (!sourceAlreadyExists) {
                                            inputPortal.sourceFrom.push({
                                                businessLogicName: sourceName,
                                                outputPortal: outputPortalName
                                            });
                                            
                                            // Update connectionMap
                                            const key = `${sourceName}|||${outputPortalName}`;
                                            connectionMap.outputToInput[key] = connectionMap.outputToInput[key] || [];
                                            
                                            const inputPortalName = inputPortal.portalName || `Input: ${inputPortal.targetPath}`;
                                            connectionMap.outputToInput[key].push({
                                                businessLogicName: itemName,
                                                inputPortal: inputPortalName
                                            });
                                            
                                            // Connection between items
                                            if (connectionMap.businessLogicMap[itemName]) {
                                                connectionMap.businessLogicMap[itemName].previous[sourceName] = true;
                                            }
                                            
                                            statistics.totalConnections++;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            
            // Check output portals
            if (item.outputPortals) {
                for (let j = 0; j < item.outputPortals.length; j++) {
                    const outputPortal = item.outputPortals[j];
                    
                    // If outputPortal doesn't have targetTo, look for potential target input portals
                    if (!outputPortal.targetTo || outputPortal.targetTo.length === 0) {
                        // Create empty array for targetTo
                        outputPortal.targetTo = outputPortal.targetTo || [];
                        
                        // Find input portals with the same path
                        for (let k = 0; k < data.length; k++) {
                            const targetItem = data[k];
                            const targetIsCronJob = targetItem.jobType === "CRON";
                            const targetName = targetIsCronJob ? targetItem.jobName : targetItem.businessLogicName;
                            
                            if (!targetName || targetName === itemName) continue;
                            
                            if (targetItem.inputPortals) {
                                for (let l = 0; l < targetItem.inputPortals.length; l++) {
                                    const inputPortal = targetItem.inputPortals[l];
                                    
                                    if (inputPortal.targetPath === outputPortal.targetPath) {
                                        // Add target to outputPortal.targetTo
                                        const inputPortalName = inputPortal.portalName || `Input: ${inputPortal.targetPath}`;
                                        
                                        // Check if target already exists
                                        let targetAlreadyExists = false;
                                        for (let m = 0; m < outputPortal.targetTo.length; m++) {
                                            const t = outputPortal.targetTo[m];
                                            if (t.businessLogicName === targetName && t.inputPortal === inputPortalName) {
                                                targetAlreadyExists = true;
                                                break;
                                            }
                                        }
                                        
                                        if (!targetAlreadyExists) {
                                            outputPortal.targetTo.push({
                                                businessLogicName: targetName,
                                                inputPortal: inputPortalName,
                                                filePattern: inputPortal.fnameText1 || "*"
                                            });
                                            
                                            // Update connectionMap
                                            const outputPortalName = outputPortal.portalName || `Output: ${outputPortal.targetPath}`;
                                            const key = `${itemName}|||${outputPortalName}`;
                                            connectionMap.inputToOutput[key] = connectionMap.inputToOutput[key] || [];
                                            connectionMap.inputToOutput[key].push({
                                                businessLogicName: targetName,
                                                inputPortal: inputPortalName,
                                                filePattern: inputPortal.fnameText1 || "*"
                                            });
                                            
                                            // Connection between items
                                            if (connectionMap.businessLogicMap[itemName]) {
                                                connectionMap.businessLogicMap[itemName].next[targetName] = true;
                                            }
                                            
                                            statistics.totalConnections++;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        
        // Update statistics in UI
        updateStatistics();
        
        return data;
    }

    // Update statistics in UI
    function updateStatistics() {
        // Display statistics
        statistics_div.classList.remove('hidden');
        
        statsGrid.innerHTML = `
            <div class="stats-card">
                <div class="stats-value">${statistics.totalBusinessLogics}</div>
                <div class="stats-label">Business Logic Units</div>
            </div>
            <div class="stats-card">
                <div class="stats-value">${statistics.totalCronJobs}</div>
                <div class="stats-label">CRON Jobs</div>
            </div>
            <div class="stats-card">
                <div class="stats-value">${statistics.totalInputPortals}</div>
                <div class="stats-label">Input Portals</div>
            </div>
            <div class="stats-card">
                <div class="stats-value">${statistics.totalOutputPortals}</div>
                <div class="stats-label">Output Portals</div>
            </div>
            <div class="stats-card">
                <div class="stats-value">${statistics.totalOperations}</div>
                <div class="stats-label">Operations</div>
            </div>
            <div class="stats-card">
                <div class="stats-value">${statistics.totalConnections}</div>
                <div class="stats-label">Data Connections</div>
            </div>
        `;
    }

    // Funkce pro zobrazení seznamu Business Logic jednotek
    function renderBusinessLogicList(searchQuery = '') {
        if (!jsonData) return;
        
        blItems.innerHTML = '';
        
        // Prepare flat list of BL units and CRON jobs
        let filteredItems = [];
        let visibleCount = 0;
        const searchLower = searchQuery.toLowerCase();
        const matchedByPortal = new Set(); // Track items matched by portal
        
        for (let i = 0; i < jsonData.length; i++) {
            const item = jsonData[i];
            let matchedItem = false;
            const isCronJob = item.jobType === "CRON";
            const itemName = isCronJob ? item.jobName : item.businessLogicName;
            
            if (!itemName) continue; // Skip items without a name
            
            // Check if name matches search query
            if (!searchQuery || itemName.toLowerCase().includes(searchLower)) {
                matchedItem = true;
            }
            
            // If not matched by name, check portals
            if (!matchedItem && searchQuery) {
                // Check input portals
                if (item.inputPortals && item.inputPortals.length > 0) {
                    for (let j = 0; j < item.inputPortals.length; j++) {
                        const portal = item.inputPortals[j];
                        const portalName = portal.portalName || (portal.targetPath ? `Input: ${portal.targetPath}` : '');
                        if (portalName.toLowerCase().includes(searchLower)) {
                            matchedItem = true;
                            matchedByPortal.add(itemName);
                            break;
                        }
                    }
                }
                
                // Check output portals if still not matched
                if (!matchedItem && item.outputPortals && item.outputPortals.length > 0) {
                    for (let j = 0; j < item.outputPortals.length; j++) {
                        const portal = item.outputPortals[j];
                        const portalName = portal.portalName || (portal.targetPath ? `Output: ${portal.targetPath}` : '');
                        if (portalName.toLowerCase().includes(searchLower)) {
                            matchedItem = true;
                            matchedByPortal.add(itemName);
                            break;
                        }
                    }
                }
                
                // For CRON jobs, also check script name
                if (!matchedItem && isCronJob && item.scriptName) {
                    if (item.scriptName.toLowerCase().includes(searchLower)) {
                        matchedItem = true;
                    }
                }
            }
            
            // Add to filtered results if matched
            if (matchedItem) {
                filteredItems.push({
                    item: item,
                    isPortalMatch: matchedByPortal.has(itemName),
                    isCronJob: isCronJob
                });
                visibleCount++;
            }
        }
        
        // Update counter
        blCount.textContent = visibleCount;
        
        // Check if there are any results
        if (visibleCount === 0) {
            blItems.innerHTML = `
                <div class="bl-empty-state">
                    <div class="bl-empty-icon">🔍</div>
                    <p>No Business Logic units, CRON jobs or portals match your search</p>
                </div>
            `;
            return;
        }
        
        // Sort items alphabetically by name
        filteredItems.sort(function(a, b) {
            const nameA = a.isCronJob ? a.item.jobName : a.item.businessLogicName;
            const nameB = b.isCronJob ? b.item.jobName : b.item.businessLogicName;
            return nameA.localeCompare(nameB);
        });
        
        // Create list of all items
        const listContainer = document.createElement('div');
        listContainer.className = 'bl-items-flat';
        
        // Add items
        for (let i = 0; i < filteredItems.length; i++) {
            const itemData = filteredItems[i];
            const item = itemData.item;
            const isPortalMatch = itemData.isPortalMatch;
            const isCronJob = itemData.isCronJob;
            const itemName = isCronJob ? (item.jobName || "Unnamed CRON Job") : item.businessLogicName;
            
            const listItem = document.createElement('div');
            listItem.className = `bl-item ${isCronJob ? 'cron-job' : ''}`;
            
            // For portal matches, show an indicator and add a title tooltip
            if (isPortalMatch && searchQuery) {
                listItem.innerHTML = `
                    <span class="bl-name">${itemName}</span>
                    <span class="portal-match-indicator" title="Matched by portal">🔍</span>
                `;
                listItem.title = "Matched by portal";
            } else {
                // For CRON jobs, add an icon
                if (isCronJob) {
                    listItem.innerHTML = `
                        <span class="bl-name">${itemName}</span>
                        <span class="cron-indicator" title="CRON job">⏱️</span>
                    `;
                    listItem.title = "CRON job";
                } else {
                    listItem.innerHTML = `<span class="bl-name">${itemName}</span>`;
                }
            }
            
            listItem.addEventListener('click', function() {
                if (isCronJob) {
                    displayCronJob(item);
                } else {
                    displayBusinessLogic(item.businessLogicName);
                }
            });
            
            // Mark active item
            if (currentBL && 
                ((isCronJob && currentBL.jobName === item.jobName) || 
                 (!isCronJob && currentBL.businessLogicName === item.businessLogicName))) {
                listItem.classList.add('active');
            }
            
            listContainer.appendChild(listItem);
        }
        
        blItems.appendChild(listContainer);
    }

    // Display Business Logic detail
    function displayBusinessLogic(blName) {
        if (!jsonData || !businessLogicIndex[blName]) return;
        
        // Created detailed Business Logic object with prefix info if needed
        const businessLogic = businessLogicIndex[blName];
        if (!businessLogic) return;
        
        currentBL = businessLogic;
        blDetail.classList.remove('hidden');
        
        // Set active item in list
        document.querySelectorAll('.bl-item').forEach(item => {
            item.classList.remove('active');
            const nameSpan = item.querySelector('.bl-name');
            if (nameSpan && nameSpan.textContent === blName) {
                item.classList.add('active');
            }
        });
        
        // Check if there's a search query in the input field
        // If so, try to find matching portals in the newly displayed BL
        const searchQuery = searchInput.value.trim();
        if (searchQuery) {
            // Use a small timeout to allow the DOM to update with the new BL view
            setTimeout(function() {
                findPortalInView(searchQuery);
            }, 100);
        }
        
        // Create HTML for detail
        let html = `
            <div class="card">
                <div class="card-header">
                    <h5 class="mb-0">${businessLogic.businessLogicName}</h5>
                </div>
                <div class="card-body">
        `;
        
        // Input portals
        if (businessLogic.inputPortals && businessLogic.inputPortals.length > 0) {
            html += `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-arrow-down me-2"></i> Input Portals
                        <span class="badge bg-secondary rounded-pill ms-2">${businessLogic.inputPortals.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < businessLogic.inputPortals.length; i++) {
                const portal = businessLogic.inputPortals[i];
                html += `
                    <div class="portal-item input-portal mb-3" data-portal-name="${portal.portalName}">
                        <div class="portal-icon input-icon"><i class="fas fa-arrow-down"></i></div>
                        <div class="portal-content">
                            <div class="portal-name">${portal.portalName}</div>
                            <div class="portal-details">
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Target:</span>
                                    <span>${portal.targetName}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Path:</span>
                                    <span class="font-monospace">${portal.targetPath}</span>
                                </div>
                                ${portal.fnameText1 ? `
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Pattern:</span>
                                    <span>${portal.fnameText1}</span>
                                </div>
                                ` : ''}
                            </div>
                `;
                
                // Add source data for this portal
                if (portal.sourceFrom && portal.sourceFrom.length > 0) {
                    for (let j = 0; j < portal.sourceFrom.length; j++) {
                        const source = portal.sourceFrom[j];
                        html += `
                            <div class="source-target" data-bl="${source.businessLogicName}">
                                <div class="source-target-icon"><i class="fas fa-arrow-left"></i></div>
                                <span>From: ${source.businessLogicName} (${source.outputPortal}) <span class="navigation-hint">Click to navigate</span></span>
                            </div>
                        `;
                    }
                }
                
                html += `
                        </div>
                    </div>
                `;
            }
            
            html += `</div>`;
        }
        
        // Operations
        if (businessLogic.operations && businessLogic.operations.length > 0) {
            html += `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-cogs me-2"></i> Operations
                        <span class="badge bg-secondary rounded-pill ms-2">${businessLogic.operations.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < businessLogic.operations.length; i++) {
                const operation = businessLogic.operations[i];
                html += `
                    <div class="operation-item mb-3">
                        <div class="operation-icon"><i class="fas fa-cog"></i></div>
                        <div class="operation-content">
                            <div class="operation-name">${operation.operationName}</div>
                            <div class="operation-details">
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Script:</span>
                                    <span>${operation.scriptName}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            html += `</div>`;
        }
        
        // Output portals
        if (businessLogic.outputPortals && businessLogic.outputPortals.length > 0) {
            html += `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-arrow-up me-2"></i> Output Portals
                        <span class="badge bg-secondary rounded-pill ms-2">${businessLogic.outputPortals.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < businessLogic.outputPortals.length; i++) {
                const portal = businessLogic.outputPortals[i];
                html += `
                    <div class="portal-item output-portal mb-3" data-portal-name="${portal.portalName}">
                        <div class="portal-icon output-icon"><i class="fas fa-arrow-up"></i></div>
                        <div class="portal-content">
                            <div class="portal-name">${portal.portalName}</div>
                            <div class="portal-details">
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Target:</span>
                                    <span>${portal.targetName}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Path:</span>
                                    <span class="font-monospace">${portal.targetPath}</span>
                                </div>
                            </div>
                `;
                
                // Add targets for this portal
                if (portal.targetTo && portal.targetTo.length > 0) {
                    for (let j = 0; j < portal.targetTo.length; j++) {
                        const target = portal.targetTo[j];
                        html += `
                            <div class="source-target" data-bl="${target.businessLogicName}">
                                <div class="source-target-icon"><i class="fas fa-arrow-right"></i></div>
                                <span>To: ${target.businessLogicName} (${target.inputPortal}) ${target.filePattern ? `[Pattern: ${target.filePattern}]` : ''} <span class="navigation-hint">Click to navigate</span></span>
                            </div>
                        `;
                    }
                }
                
                html += `
                        </div>
                    </div>
                `;
            }
            
            html += `</div>`;
        }
        
        html += `</div></div>`;
        
        blDetail.innerHTML = html;
        
        // Add event listeners for navigation
        document.querySelectorAll('.source-target').forEach(function(element) {
            element.addEventListener('click', function() {
                const targetBL = this.getAttribute('data-bl');
                if (targetBL && businessLogicIndex[targetBL]) {
                    // Check the type of target component
                    if (businessLogicIndex[targetBL].jobType === "CRON") {
                        displayCronJob(businessLogicIndex[targetBL]);
                    } else {
                        displayBusinessLogic(targetBL);
                    }
                }
            });
        });
    }

    // Display CRON job detail
    function displayCronJob(cronJob) {
        // Handle case when receiving string (name) instead of object
        if (typeof cronJob === 'string' && businessLogicIndex[cronJob]) {
            cronJob = businessLogicIndex[cronJob];
        }
        
        if (!cronJob) return;
        
        currentBL = cronJob;
        blDetail.classList.remove('hidden');
        
        // Set active item in list
        document.querySelectorAll('.bl-item').forEach(function(item) {
            item.classList.remove('active');
            const nameSpan = item.querySelector('.bl-name');
            if (nameSpan && nameSpan.textContent === cronJob.jobName) {
                item.classList.add('active');
            }
        });
        
        // Check if there's a search query in the input field
        // If so, try to find matching portals in the newly displayed BL
        const searchQuery = searchInput.value.trim();
        if (searchQuery) {
            // Use a small timeout to allow the DOM to update with the new BL view
            setTimeout(function() {
                findPortalInView(searchQuery);
            }, 100);
        }
        
        // Create HTML for detail
        let html = `
            <div class="card">
                <div class="card-header">
                    <h5 class="mb-0">
                        ${cronJob.jobName || "Unnamed CRON Job"}
                        <span class="badge bg-primary ms-2">CRON Job</span>
                    </h5>
                </div>
                <div class="card-body">
                    <div class="bl-section mb-4">
                        <div class="bl-section-title mb-3">
                            <i class="fas fa-cogs me-2"></i> Script Information
                        </div>
                        <div class="cron-details">
                            <div class="detail-row mb-2">
                                <span class="fw-bold me-2">Script:</span>
                                <span>${cronJob.scriptName || 'N/A'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="fw-bold me-2">Job Type:</span>
                                <span>${cronJob.jobType}</span>
                            </div>
                        </div>
                    </div>
        `;
        
        // Input portals
        if (cronJob.inputPortals && cronJob.inputPortals.length > 0) {
            html += `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-arrow-down me-2"></i> Input Portals
                        <span class="badge bg-secondary rounded-pill ms-2">${cronJob.inputPortals.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < cronJob.inputPortals.length; i++) {
                const portal = cronJob.inputPortals[i];
                const portalName = portal.portalName || "";
                
                html += `
                    <div class="portal-item input-portal mb-3" data-portal-name="${portal.portalName || portal.targetPath}">
                        <div class="portal-icon input-icon"><i class="fas fa-arrow-down"></i></div>
                        <div class="portal-content">
                            ${portalName ? `<div class="portal-name">${portalName}</div>` : ''}
                            <div class="portal-details">
                                ${portal.targetName && portal.targetName !== 'undefined' ? `
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Target:</span>
                                    <span>${portal.targetName}</span>
                                </div>` : ''}
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Path:</span>
                                    <span class="font-monospace">${portal.targetPath}</span>
                                </div>
                                ${portal.fnameText1 ? `
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Pattern:</span>
                                    <span>${portal.fnameText1}</span>
                                </div>
                                ` : ''}
                            </div>
                `;
                
                // Add sources for this portal
                if (portal.sourceFrom && portal.sourceFrom.length > 0) {
                    for (let j = 0; j < portal.sourceFrom.length; j++) {
                        const source = portal.sourceFrom[j];
                        html += `
                            <div class="source-target" data-bl="${source.businessLogicName}">
                                <div class="source-target-icon"><i class="fas fa-arrow-left"></i></div>
                                <span>From: ${source.businessLogicName} (${source.outputPortal}) <span class="navigation-hint">Click to navigate</span></span>
                            </div>
                        `;
                    }
                }
                
                html += `
                        </div>
                    </div>
                `;
            }
            
            html += `</div>`;
        }
        
        // Output portals
        if (cronJob.outputPortals && cronJob.outputPortals.length > 0) {
            html += `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-arrow-up me-2"></i> Output Portals
                        <span class="badge bg-secondary rounded-pill ms-2">${cronJob.outputPortals.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < cronJob.outputPortals.length; i++) {
                const portal = cronJob.outputPortals[i];
                const portalName = portal.portalName || "";
                
                const portalClass = `output-portal-${i % 5}`;
                
                html += `
                    <div class="portal-item output-portal ${portalClass} mb-3" data-portal-name="${portal.portalName || portal.targetPath}">
                        <div class="portal-icon output-icon"><i class="fas fa-arrow-up"></i></div>
                        <div class="portal-content">
                            <div class="d-flex align-items-center">
                                ${portalName ? `<div class="portal-name">${portalName}</div>` : ''}
                                <span class="portal-index-badge">#${i + 1}</span>
                            </div>
                            <div class="portal-details">
                                ${portal.targetName && portal.targetName !== 'undefined' ? `
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Target:</span>
                                    <span>${portal.targetName}</span>
                                </div>` : ''}
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Path:</span>
                                    <span class="font-monospace">${portal.targetPath}</span>
                                </div>
                            </div>
                `;
                
                // Add targets for this portal
                if (portal.targetTo && portal.targetTo.length > 0) {
                    for (let j = 0; j < portal.targetTo.length; j++) {
                        const target = portal.targetTo[j];
                        html += `
                            <div class="source-target" data-bl="${target.businessLogicName}">
                                <div class="source-target-icon"><i class="fas fa-arrow-right"></i></div>
                                <span>To: ${target.businessLogicName} (${target.inputPortal}) ${target.filePattern ? `[Pattern: ${target.filePattern}]` : ''} <span class="navigation-hint">Click to navigate</span></span>
                            </div>
                        `;
                    }
                }
                
                html += `
                        </div>
                    </div>
                `;
            }
            
            html += `</div>`;
        }
        
        // Error outputs
        if (cronJob.errorOutputs && cronJob.errorOutputs.length > 0) {
            html += `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-exclamation-triangle me-2"></i> Error Outputs
                        <span class="badge bg-secondary rounded-pill ms-2">${cronJob.errorOutputs.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < cronJob.errorOutputs.length; i++) {
                const portal = cronJob.errorOutputs[i];
                const portalName = portal.portalName || "";
                
                html += `
                    <div class="portal-item error-portal mb-3" data-portal-name="${portal.portalName || portal.targetPath}">
                        <div class="portal-icon error-icon"><i class="fas fa-exclamation-triangle"></i></div>
                        <div class="portal-content">
                            ${portalName ? `<div class="portal-name">${portalName}</div>` : ''}
                            <div class="portal-details">
                                ${portal.targetName && portal.targetName !== 'undefined' ? `
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Target:</span>
                                    <span>${portal.targetName}</span>
                                </div>` : ''}
                                <div class="detail-row">
                                    <span class="fw-bold me-2">Path:</span>
                                    <span class="font-monospace">${portal.targetPath}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            html += `</div>`;
        }
        
        // Related Business Logic units
        const relatedSections = [];
        
        // Previous Business Logic units
        if (cronJob.previousBusinessLogics && cronJob.previousBusinessLogics.length > 0) {
            let prevSection = `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-arrow-left me-2"></i> Previous Business Logic
                        <span class="badge bg-secondary rounded-pill ms-2">${cronJob.previousBusinessLogics.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < cronJob.previousBusinessLogics.length; i++) {
                const blRef = cronJob.previousBusinessLogics[i];
                prevSection += `
                    <div class="related-bl-item mb-3" data-bl="${blRef}">
                        <div class="related-bl-icon"><i class="fas fa-arrow-left"></i></div>
                        <div class="related-bl-content">
                            <div class="related-bl-name">${blRef}</div>
                            <span class="navigation-hint">Click to navigate</span>
                        </div>
                    </div>
                `;
            }
            
            prevSection += `</div>`;
            relatedSections.push(prevSection);
        }
        
        // Next Business Logic units
        if (cronJob.nextBusinessLogics && cronJob.nextBusinessLogics.length > 0) {
            let nextSection = `
                <div class="bl-section mb-4">
                    <div class="bl-section-title mb-3">
                        <i class="fas fa-arrow-right me-2"></i> Next Business Logic
                        <span class="badge bg-secondary rounded-pill ms-2">${cronJob.nextBusinessLogics.length}</span>
                    </div>
            `;
            
            for (let i = 0; i < cronJob.nextBusinessLogics.length; i++) {
                const blRef = cronJob.nextBusinessLogics[i];
                nextSection += `
                    <div class="related-bl-item mb-3" data-bl="${blRef}">
                        <div class="related-bl-icon"><i class="fas fa-arrow-right"></i></div>
                        <div class="related-bl-content">
                            <div class="related-bl-name">${blRef}</div>
                            <span class="navigation-hint">Click to navigate</span>
                        </div>
                    </div>
                `;
            }
            
            nextSection += `</div>`;
            relatedSections.push(nextSection);
        }
        
        // Add related sections
        if (relatedSections.length > 0) {
            html += relatedSections.join('');
        }
        
        html += `</div></div>`;
        
        blDetail.innerHTML = html;
        
        // Add event listeners for navigation
        document.querySelectorAll('.source-target, .related-bl-item').forEach(function(element) {
            element.addEventListener('click', function() {
                const targetBL = this.getAttribute('data-bl');
                if (targetBL && businessLogicIndex[targetBL]) {
                    // Check the type of target component
                    if (businessLogicIndex[targetBL].jobType === "CRON") {
                        displayCronJob(businessLogicIndex[targetBL]);
                    } else {
                        displayBusinessLogic(targetBL);
                    }
                }
            });
        });
    }
}

// Exportujeme funkci do globálního prostoru
window.initMediationVisualizer = initMediationVisualizer;
