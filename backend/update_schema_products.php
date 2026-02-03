<?php
require 'db.php';

try {
    // Add condition column
    $check = $pdo->query("SHOW COLUMNS FROM products LIKE 'condition'");
    if ($check->rowCount() == 0) {
        $pdo->exec("ALTER TABLE products ADD COLUMN `condition` VARCHAR(50) DEFAULT NULL");
        echo "Added condition column.<br>";
    } else {
        echo "Condition column already exists.<br>";
    }

    // Add location column
    $check = $pdo->query("SHOW COLUMNS FROM products LIKE 'location'");
    if ($check->rowCount() == 0) {
        $pdo->exec("ALTER TABLE products ADD COLUMN location VARCHAR(255) DEFAULT NULL");
        echo "Added location column.<br>";
    } else {
        echo "Location column already exists.<br>";
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "<br>";
}
?>
