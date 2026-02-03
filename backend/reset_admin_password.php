<?php
require 'db.php';

$email = 'admin@whitemarket.com';
$password = 'password'; // The new password
$hashed_password = password_hash($password, PASSWORD_BCRYPT);

try {
    $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE email = ?");
    $stmt->execute([$hashed_password, $email]);

    if ($stmt->rowCount() > 0) {
        echo "Password for $email has been reset to '$password'.";
    } else {
        // Check if user exists
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
             echo "User exists but password update failed (maybe it was already set to this?).";
        } else {
             // Create the user if not exists
             $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
             $stmt->execute(['Admin User', $email, $hashed_password, 'admin']);
             echo "Admin user created with password '$password'.";
        }
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>