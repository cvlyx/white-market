<?php
require 'db.php';

try {
    // Add images column to products table if it doesn't exist
    $stmt = $pdo->prepare("SHOW COLUMNS FROM products LIKE 'images'");
    $stmt->execute();
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE products ADD COLUMN images TEXT DEFAULT NULL");
        echo "Added 'images' column to products table.\n";
    } else {
        echo "'images' column already exists.\n";
    }

    // Add colors column to products table if it doesn't exist
    $stmt = $pdo->prepare("SHOW COLUMNS FROM products LIKE 'colors'");
    $stmt->execute();
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE products ADD COLUMN colors TEXT DEFAULT NULL");
        echo "Added 'colors' column to products table.\n";
    } else {
        echo "'colors' column already exists.\n";
    }

} catch (PDOException $e) {
    echo "Error updating schema: " . $e->getMessage() . "\n";
}
?>
