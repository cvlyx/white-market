<?php
// Simple debug script
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require 'db.php';

$response = [];

// Check uploads directory
$uploadDir = __DIR__ . '/uploads/products/';
$response['upload_dir'] = $uploadDir;
$response['upload_dir_exists'] = is_dir($uploadDir);
$response['upload_dir_writable'] = is_writable($uploadDir);

if (is_dir($uploadDir)) {
    $response['files'] = scandir($uploadDir);
}

// Check latest products
try {
    $stmt = $pdo->query("SELECT id, name, image FROM products ORDER BY id DESC LIMIT 5");
    $response['products'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
} catch (Exception $e) {
    $response['db_error'] = $e->getMessage();
}

echo json_encode($response);
