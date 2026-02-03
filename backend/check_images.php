<?php
require 'db.php';

// Check uploads directory
$uploadDir = __DIR__ . '/uploads/products/';
$dirExists = is_dir($uploadDir);
$files = $dirExists ? scandir($uploadDir) : [];

$stmt = $pdo->query("SELECT id, name, image FROM products LIMIT 20");
$products = $stmt->fetchAll(PDO::FETCH_ASSOC);

$response = [
    'upload_dir_exists' => $dirExists,
    'upload_dir_path' => $uploadDir,
    'files_in_upload_dir' => array_slice($files, 0, 10), // Limit to first 10
    'products' => $products
];

header('Content-Type: application/json');
echo json_encode($response, JSON_PRETTY_PRINT);
?>
