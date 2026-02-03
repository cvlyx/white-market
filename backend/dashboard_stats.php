<?php
require 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

// Simple CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($method === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$role = $_GET['role'] ?? 'customer';
$user_id = $_GET['user_id'] ?? null;

if (!$user_id) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID required']);
    exit;
}

$stats = [];

try {
    if ($role === 'admin') {
        // Total Users
        $stmt = $pdo->query("SELECT COUNT(*) FROM users");
        $stats['total_users'] = $stmt->fetchColumn();

        // Total Listings
        $stmt = $pdo->query("SELECT COUNT(*) FROM products");
        $stats['total_listings'] = $stmt->fetchColumn();

        // Total Orders
        $stmt = $pdo->query("SELECT COUNT(*) FROM orders");
        $stats['total_orders'] = $stmt->fetchColumn();

        // Revenue (Sum of total_amount from orders)
        $stmt = $pdo->query("SELECT SUM(total_amount) FROM orders");
        $stats['revenue'] = $stmt->fetchColumn() ?: 0;

    } elseif ($role === 'seller') {
        // My Active Listings
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM products WHERE seller_id = ?");
        $stmt->execute([$user_id]);
        $stats['active_listings'] = $stmt->fetchColumn();

        // My Revenue (Sum of price * quantity from order_items for my products)
        // Note: order_items might not be populated if checkout isn't fully robust yet, so this might return 0
        $stmt = $pdo->prepare("
            SELECT SUM(oi.price * oi.quantity) 
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE p.seller_id = ?
        ");
        $stmt->execute([$user_id]);
        $stats['revenue'] = $stmt->fetchColumn() ?: 0;

        // Unread Messages (Mock for now as we don't have a messages table yet)
        $stats['unread_messages'] = 0;
        
        // Total Views (Mock for now as we don't have analytics yet)
        $stats['total_views'] = 0;

    } else {
        // Customer
        // My Orders
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM orders WHERE user_id = ?");
        $stmt->execute([$user_id]);
        $stats['my_orders'] = $stmt->fetchColumn();

        // Wishlist (Mock for now)
        $stats['wishlist'] = 0;

        // Unread Messages (Mock for now)
        $stats['unread_messages'] = 0;
    }

    echo json_encode($stats);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>