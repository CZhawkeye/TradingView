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

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $user_id = $_POST['user_id'];

    // Zkontrolujeme, zda se nepokoušíme smazat uživatele 'admin'
    $stmt = $pdo->prepare("SELECT username FROM users WHERE id = ?");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();

    if ($user && $user['username'] === 'admin') {
        $message = "Nelze smazat uživatele 'admin'. Tento účet je chráněn.";
    } else {
        $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
        if ($stmt->execute([$user_id])) {
            $message = "Uživatel úspěšně smazán.";
        } else {
            $message = "Chyba při mazání uživatele.";
        }
    }
}

// Získání seznamu uživatelů
$stmt = $pdo->query("SELECT id, username FROM users WHERE username != 'admin'");
$users = $stmt->fetchAll();
?>

<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Delete User - Intermediate Monitoring Console</title>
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

        .form-control, .form-select {
            background-color: var(--bg-color);
            color: var(--text-color);
            border: 1px solid #dee2e6;
        }

        .form-control::placeholder, .form-select::placeholder {
            color: var(--text-color);
            opacity: 0.7;
        }

        .btn-danger, .btn-secondary {
            border-color: var(--text-color);
        }
    </style>
</head>
<body>
    <div class="container mt-5">
        <h2>Delete User</h2>
        <?php if ($message): ?>
            <div class="alert <?php echo strpos($message, 'úspěšně') !== false ? 'alert-success' : 'alert-danger'; ?>"><?php echo $message; ?></div>
        <?php endif; ?>
        <form method="POST" onsubmit="return confirm('Are you sure you want to delete this user?');">
            <div class="mb-3">
                <label for="user_id" class="form-label">Select User</label>
                <select class="form-select" id="user_id" name="user_id" required>
                    <?php foreach ($users as $user): ?>
                        <option value="<?php echo $user['id']; ?>"><?php echo htmlspecialchars($user['username']); ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <button type="submit" class="btn btn-danger">Delete User</button>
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

