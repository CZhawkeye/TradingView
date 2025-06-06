<nav id="sidebar" class="sidebar">
    <div class="position-sticky">
        <ul class="nav flex-column">
            <li class="nav-item">
                <a class="nav-link" href="#" data-bs-toggle="collapse" data-bs-target="#dashboardSubmenu">
                    <i class="fas fa-tachometer-alt me-2"></i>
                    Dashboard
                </a>
                <div class="collapse show" id="dashboardSubmenu">
                    <ul class="nav flex-column ms-3">
                        <?php foreach ($server_config as $server => $config): ?>
                            <?php if ($server !== 'global_config'): ?>
                                <li class="nav-item">
                                    <a class="nav-link server-link" href="#" data-server="<?php echo $server; ?>">
                                        <i class="fas fa-server me-2 <?php echo $config['status'] === 'active' ? 'server-icon-active' : 'server-icon-standby'; ?>"></i>
                                        <?php echo $server; ?>
                                        <?php if (isset($config['default']) && $config['default']): ?>
                                            <span class="badge bg-primary ms-2">Default</span>
                                        <?php endif; ?>
                                    </a>
                                </li>
                            <?php endif; ?>
                        <?php endforeach; ?>
                    </ul>
                </div>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#" data-bs-toggle="collapse" data-bs-target="#userManagementSubmenu">
                    <i class="fas fa-users me-2"></i>
                    User Management
                </a>
                <div class="collapse" id="userManagementSubmenu">
                    <ul class="nav flex-column ms-3">
                        <li class="nav-item">
                            <a class="nav-link" href="user_management/add_user.php">
                                <i class="fas fa-user-plus me-2"></i>
                                Add User
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="user_management/delete_user.php">
                                <i class="fas fa-user-minus me-2"></i>
                                Delete User
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="user_management/change_password.php">
                                <i class="fas fa-key me-2"></i>
                                Change Password
                            </a>
                        </li>
                    </ul>
                </div>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#" data-bs-toggle="collapse" data-bs-target="#monitoringToolsSubmenu">
                    <i class="fas fa-chart-line me-2"></i>
                    Monitoring Tools
                </a>
                <div class="collapse" id="monitoringToolsSubmenu">
                    <ul class="nav flex-column ms-3">
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadMonitoringTool('portal_info'); return false;">
                                <i class="fas fa-info-circle me-2"></i>
                                Portal Information
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadMonitoringTool('filereg_info'); return false;">
                                <i class="fas fa-solid fa-sitemap me-2"></i>
                                File registry info
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadMonitoringTool('ito_logs'); return false;">
                                <i class="fa-solid fa-heart-pulse me-2"></i>
                                Monitoring ITO logs
                            </a>
                        </li>
                        <li class="nav-item">
                	    <a class="nav-link" href="#" onclick="loadMonitoringTool('count_volume_analysis'); return false;">
                    	        <i class="fas fa-chart-bar me-2"></i>
                                Count and Volume Analysis
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadMonitoringTool('portal_heatmap'); return false;">
                                <i class="fa-solid fa-heart-crack me-2"></i>
                                Heatmap Portals
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadMonitoringTool('mediation_visualizer'); return false;">
                                <i class="fas fa-project-diagram me-2"></i>
        			Automatic mediation visualizer
    			    </a>
			</li>
                    </ul>
                </div>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#" data-bs-toggle="collapse" data-bs-target="#documentationSubmenu">
                    <i class="fas fa-book me-2"></i>
                    Documentation
                </a>
                <div class="collapse" id="documentationSubmenu">
                    <ul class="nav flex-column ms-3">
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadDocumentation('howto'); return false;">
                                <i class="fas fa-lightbulb me-2"></i>
                                IntermediatE documentation tips
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadDocumentation('cblrep_405_406'); return false;">
                                <i class="fas fa-project-diagram me-2"></i>
                                CBLREP lximb405/lximb406
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="loadDocumentation('cblrep_407_408'); return false;">
                                <i class="fas fa-project-diagram me-2"></i>
                                CBLREP lximb407/lximb408
                            </a>
                        </li>
                    </ul>
                </div>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#" data-bs-toggle="collapse" data-bs-target="#emergencySubmenu">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Emergency
                </a>
                <div class="collapse" id="emergencySubmenu">
                    <ul class="nav flex-column ms-3">
                        <li class="nav-item">
                            <a class="nav-link" href="https://ordosd.cz.o2/OSD/view/OrdoReport_Show/StandbyDuty_overview/?viewId=c2roz" target="_blank">
                                <i class="fas fa-phone-alt me-2"></i>
                                IT on call teams
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="http://nmcbot.cz.o2/ntnmc/emergency/pohotovost_ss_tac.php" target="_blank">
                                <i class="fas fa-network-wired me-2"></i>
                                Network on call teams
                            </a>
                        </li>
                    </ul>
                </div>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="logout.php">
                    <i class="fas fa-sign-out-alt me-2"></i>
                    Logout
                </a>
            </li>
        </ul>
    </div>
</nav>
