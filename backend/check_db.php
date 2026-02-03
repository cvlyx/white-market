<?php
require 'db.php';

echo "Checking database tables...\n";

try {
    $tables = ['users', 'products', 'favorites', 'messages'];
    foreach ($tables as $table) {
        $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
        if ($stmt->rowCount() > 0) {
            echo "[OK] Table '$table' exists.\n";
            // Check columns
            $stmt = $pdo->query("DESCRIBE $table");
            $columns = $stmt->fetchAll(PDO::FETCH_COLUMN);
            echo " - Columns: " . implode(", ", $columns) . "\n";
        } else {
            echo "[MISSING] Table '$table' DOES NOT exist.\n";
        }
    }
} catch (PDOException $e) {
    echo "[ERROR] Database error: " . $e->getMessage() . "\n";
}
?>
