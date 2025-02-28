<?php
session_start(); // Zajistí, že session je inicializována hned na začátku

require_once '../config/config.php';
require_once '../includes/auth.php';
require_once '../includes/functions.php';

// Pokud je uživatel již přihlášen, přesměrujeme ho na dashboard
if (is_user_logged_in()) {
    header("Location: dashboard.php");
    exit();
}

$error = '';

// Zpráva pro timeout
if (isset($_GET['timeout']) && $_GET['timeout'] == 1) {
    $error = "Vaše relace vypršela z důvodu neaktivity (240 minut). Přihlaste se prosím znovu.";
}

// Zpráva pro timeout
if (isset($_GET['timeout']) && $_GET['timeout'] == 1) {
    $error = "Your session has expired due to inactivity (240 minutes). Please log in again.";
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $username = $_POST['username'];
    $password = $_POST['password'];

    // Autentifikace uživatele
    if (authenticate_user($username, $password)) {
        // Nastavení session proměnných po úspěšném přihlášení
        $_SESSION['user_id'] = get_user_id($username);
        $_SESSION['username'] = $username;
        $_SESSION['last_activity'] = time();  // Čas poslední aktivity pro session

        log_event("User $username successfully logged in", 'info');
        
        // Přesměrování na dashboard po úspěšném přihlášení
        header("Location: dashboard.php");
        exit();
    } else {
        log_event("Failed login attempt for user $username", 'warning');
        $error = "Invalid username or password"; // Nastavíme chybovou zprávu
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ime2 Monitoring Console - Login</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.1.3/css/bootstrap.min.css" rel="stylesheet">
    <link href="css/style.css" rel="stylesheet"> <!-- Externí styl -->
</head>
<body>
    <!-- Matrix pozadí -->
    <canvas id="matrix"></canvas>

    <div class="container-fluid d-flex flex-column align-items-center justify-content-center vh-100">
        <!-- Nápis Ime2 Monitoring Console -->
        <h1 class="text-white mb-5">INTERMEDIATE MONITORING CONSOLE</h1>

        <div class="login-card">
            <div class="card-body animate__animated animate__fadeIn">
                <!-- Nadpis Login s animovaným logem -->
                <div class="login-header d-flex align-items-center">
                    <!-- Animace teček -->
                    <div class="dots">
                        <div class="dot dot1"></div>
                        <div class="dot dot2"></div>
                        <div class="dot dot3"></div>
                        <div class="dot dot4"></div>
                        <div class="dot dot5"></div>
                        <div class="dot dot6"></div>
                        <div class="dot dot7"></div>
                    </div>
                    <h2 class="text-center mb-4 ms-3">Login</h2> <!-- Vzdálenost od teček -->
                </div>
                <!-- Pokud je chyba, zobrazíme chybovou hlášku -->
                <?php if ($error): ?>
                    <div class="alert alert-danger" role="alert">
                        <?php echo htmlspecialchars($error); ?>
                    </div>
                <?php endif; ?>
                <form id="login-form" action="login.php" method="post">
                    <div class="form-group mb-3">
                        <label for="username" class="form-label">Username</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-person"></i></span>
                            <input type="text" class="form-control" id="username" name="username" required>
                        </div>
                    </div>
                    <div class="form-group mb-3">
                        <label for="password" class="form-label">Password</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-lock"></i></span>
                            <input type="password" class="form-control" id="password" name="password" required>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 btn-pulse">
                        Login
                    </button>
                </form>
            </div>
        </div>
    </div>

    <!-- Matrix JavaScript -->
    <script>
        const canvas = document.getElementById("matrix");
        const ctx = canvas.getContext("2d");

        // Funkce pro nastavení velikosti canvas podle velikosti okna
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        window.addEventListener("resize", resizeCanvas);
        resizeCanvas();  // Inicializace canvas na celou obrazovku

        // Znaková sada pro Matrix efekt
        const katakana = "アカサタナハマヤラワガザダバパイキシチニヒミリギジヂビピウクスツヌフムユルグズブプエケセテネヘメレゲゼデベペオコソトノホモヨロヲゴゾドボポ";
        const latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        const nums = "0123456789";
        const alphabet = katakana + latin + nums;

        const fontSize = 16;
        const columns = canvas.width / fontSize;
        const rainDrops = Array(Math.floor(columns)).fill(1);

        function drawMatrix() {
            ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = "#0000FF";  // Modrá barva textu (#0000FF místo původní zelené)
            ctx.font = `${fontSize}px monospace`;

            for (let i = 0; i < rainDrops.length; i++) {
                const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
                ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);

                if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    rainDrops[i] = 0;
                }

                rainDrops[i]++;
            }
        }

        setInterval(drawMatrix, 30);  // Opakované vykreslování každých 30 ms
    </script>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.1.3/js/bootstrap.bundle.min.js"></script>
</body>
</html>

