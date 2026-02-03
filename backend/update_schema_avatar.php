<?php
require 'db.php';

try {
    // Add avatar column if it doesn't exist
    $check = $pdo->query("SHOW COLUMNS FROM users LIKE 'avatar'");
    if ($check->rowCount() == 0) {
        $pdo->exec("ALTER TABLE users ADD COLUMN avatar VARCHAR(255) DEFAULT NULL");
        echo "Added avatar column to users table.<br>";
    } else {
        echo "Avatar column already exists.<br>";
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "<br>";
}
?>
