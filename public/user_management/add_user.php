<?php
session_start();
require_once '../../config/config.php';
require_once '../../includes/auth.php';
require_once '../../includes/functions.php';

// Ověření, zda je uživatel přihlášen a má oprávnění
if (!is_user_logged_in() || !is_admin()) {
    header("Location: ../login.php");
    exit();
}

$message = '';
$message_type = '';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $username = trim($_POST['username']);
    $password = $_POST['password'];
    $confirm_password = $_POST['confirm_password'];

    // Kontrola, zda uživatelské jméno není prázdné
    if (empty($username)) {
        $message = "Uživatelské jméno nemůže být prázdné.";
        $message_type = "danger";
    } else {
        // Kontrola, zda uživatel již neexistuje
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user_exists = $stmt->fetchColumn();

        if ($user_exists) {
            $message = "Uživatel s tímto jménem již existuje.";
            $message_type = "danger";
        } elseif ($password !== $confirm_password) {
            $message = "Hesla se neshodují.";
            $message_type = "danger";
        } else {
            $hashed_password = password_hash($password, PASSWORD_DEFAULT);

            $stmt = $pdo->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
            if ($stmt->execute([$username, $hashed_password])) {
                $message = "Uživatel úspěšně přidán.";
                $message_type = "success";
            } else {
                $message = "Chyba při přidávání uživatele.";
                $message_type = "danger";
            }
        }
    }
}
?>

<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Add User - Intermediate Monitoring Console</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.1.3/css/bootstrap.min.css" rel="stylesheet">
    <style>
        :root {
            --bg-color: #f8f9fa;
            --text-color: #212529;
        }

        [data-theme="dark"] {
            --bg-color: #212529;
            --text-color: #f8f9fa;
        }

        body {
            background-color: var(--bg-color);
            color: var(--text-color);
            transition: all 0.3s ease;
        }

        .container {
            background-color: var(--bg-color);
            color: var(--text-color);
            border-radius: 5px;
            padding: 20px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .form-control {
            background-color: var(--bg-color);
            color: var(--text-color);
            border: 1px solid #dee2e6;
        }

        .form-control::placeholder {
            color: var(--text-color);
            opacity: 0.7;
        }

        .btn-primary, .btn-secondary {
            border-color: var(--text-color);
        }
    </style>
</head>
<body>
    <div class="container mt-5">
        <h2>Add New User</h2>
        <?php if ($message): ?>
            <div class="alert alert-<?php echo $message_type; ?>"><?php echo $message; ?></div>
        <?php endif; ?>
        <form method="POST">
            <div class="mb-3">
                <label for="username" class="form-label">Username</label>
                <input type="text" class="form-control" id="username" name="username" required>
            </div>
            <div class="mb-3">
                <label for="password" class="form-label">Password</label>
                <input type="password" class="form-control" id="password" name="password" required>
            </div>
            <div class="mb-3">
                <label for="confirm_password" class="form-label">Confirm Password</label>
                <input type="password" class="form-control" id="confirm_password" name="confirm_password" required>
            </div>
            <button type="submit" class="btn btn-primary">Add User</button>
            <a href="../dashboard.php" class="btn btn-secondary">Back to Dashboard</a>
        </form>
    </div>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.1.3/js/bootstrap.bundle.min.js"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const currentTheme = localStorage.getItem('theme');

            if (currentTheme) {
                document.documentElement.setAttribute('data-theme', currentTheme);
            }
        });
    </script>
</body>
</html>

