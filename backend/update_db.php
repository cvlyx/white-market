<?php
require_once 'db.php';

try {
    // 1. Add avatar column to users table if not exists
    $stmt = $pdo->prepare("SHOW COLUMNS FROM users LIKE 'avatar'");
    $stmt->execute();
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE users ADD COLUMN avatar VARCHAR(255) NULL AFTER role");
        echo "Added 'avatar' column to 'users' table.<br>";
    } else {
        echo "'avatar' column already exists in 'users' table.<br>";
    }

    // 2. Add condition and location columns to products table if not exists
    $stmt = $pdo->prepare("SHOW COLUMNS FROM products LIKE 'condition'");
    $stmt->execute();
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE products ADD COLUMN `condition` VARCHAR(50) DEFAULT 'new' AFTER stock");
        echo "Added 'condition' column to 'products' table.<br>";
    } else {
        echo "'condition' column already exists in 'products' table.<br>";
    }

    $stmt = $pdo->prepare("SHOW COLUMNS FROM products LIKE 'location'");
    $stmt->execute();
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE products ADD COLUMN `location` VARCHAR(100) NULL AFTER `condition`");
        echo "Added 'location' column to 'products' table.<br>";
    } else {
        echo "'location' column already exists in 'products' table.<br>";
    }

    // 3. Clean up invalid image values
    $cleanup = $pdo->prepare("UPDATE products SET image = NULL WHERE image = 'Array' OR image = ''");
    $cleanup->execute();
    echo "Cleaned up invalid product image values.<br>";

    // 4. Reset admin password
    $email = 'admin@whitemarket.com';
    $newPassword = 'password123';
    $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

    // Check if admin exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    
    if ($stmt->rowCount() > 0) {
        // Update password
        $updateStmt = $pdo->prepare("UPDATE users SET password = ? WHERE email = ?");
        $updateStmt->execute([$hashedPassword, $email]);
        echo "Password for '$email' has been reset to '$newPassword'.<br>";
    } else {
        // Create admin user
        $insertStmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
        $insertStmt->execute(['Admin User', $email, $hashedPassword, 'admin']);
        echo "Created user '$email' with password '$newPassword'.<br>";
    }

} catch (PDOException $e) {
    echo "Database error: " . $e->getMessage();
}
?>
