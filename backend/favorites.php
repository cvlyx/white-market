<?php
require 'db.php';

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $userId = $_GET['user_id'] ?? null;
    $productId = $_GET['product_id'] ?? null;

    if ($userId && $productId) {
        // Check specific favorite
        $stmt = $pdo->prepare("SELECT * FROM favorites WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$userId, $productId]);
        $favorite = $stmt->fetch();
        echo json_encode(['is_favorite' => $favorite ? true : false]);
    } elseif ($userId) {
        // List all favorites for user
        $stmt = $pdo->prepare("
            SELECT p.*, f.created_at as favorited_at 
            FROM products p 
            JOIN favorites f ON p.id = f.product_id 
            WHERE f.user_id = ?
        ");
        $stmt->execute([$userId]);
        $favorites = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($favorites);
    } else {
        echo json_encode(['error' => 'User ID required']);
    }

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $userId = $data['user_id'] ?? null;
    $productId = $data['product_id'] ?? null;

    if (!$userId || !$productId) {
        echo json_encode(['error' => 'Missing fields']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)");
        $stmt->execute([$userId, $productId]);
        echo json_encode(['success' => true, 'is_favorite' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }

} elseif ($method === 'DELETE') {
    $userId = $_GET['user_id'] ?? null;
    $productId = $_GET['product_id'] ?? null;

    if (!$userId || !$productId) {
        echo json_encode(['error' => 'Missing fields']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM favorites WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$userId, $productId]);
        echo json_encode(['success' => true, 'is_favorite' => false]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
