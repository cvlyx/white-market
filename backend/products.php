<?php
require 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

// Handle CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($method === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($method === 'GET') {
    $id = isset($_GET['id']) ? $_GET['id'] : null;
    $category = isset($_GET['category']) ? $_GET['category'] : null;
    $seller_id = isset($_GET['seller_id']) ? $_GET['seller_id'] : null;

    if ($id) {
        // Get single product with seller info
        $sql = "SELECT p.*, u.name as seller_name, u.email as seller_email, u.avatar as seller_avatar 
                FROM products p 
                LEFT JOIN users u ON p.seller_id = u.id 
                WHERE p.id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($product) {
            echo json_encode($product);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Product not found']);
        }
    } else {
        // Get all products (with optional filtering)
        $sql = "SELECT p.*, u.name as seller_name, u.email as seller_email, u.avatar as seller_avatar 
                FROM products p 
                LEFT JOIN users u ON p.seller_id = u.id 
                WHERE 1=1";
        $params = [];
        
        if ($category && $category !== 'All' && $category !== 'All Collection') {
            $sql .= " AND p.category = ?";
            $params[] = $category;
        }

        if ($seller_id) {
            $sql .= " AND p.seller_id = ?";
            $params[] = $seller_id;
        }
        
        $sql .= " ORDER BY p.created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($products);
    }
} elseif ($method === 'POST') {
    // Determine if JSON or Multipart
    $contentType = isset($_SERVER["CONTENT_TYPE"]) ? trim($_SERVER["CONTENT_TYPE"]) : '';

    $seller_id = null;
    $name = null;
    $description = null;
    $price = null;
    $category = null;
    $stock = null;
    $image_url = null;
    $condition = 'new'; // Default
    $location = 'Online'; // Default

    if (strpos($contentType, 'application/json') === 0) {
        // Handle JSON
        $data = json_decode(file_get_contents('php://input'), true);
        if ($data) {
            $seller_id = $data['seller_id'] ?? null;
            $name = $data['name'] ?? null;
            $description = $data['description'] ?? null;
            $price = $data['price'] ?? null;
            $category = $data['category'] ?? null;
            $stock = $data['stock'] ?? null;
            $image_url = $data['image'] ?? null;
            $condition = $data['condition'] ?? 'new';
            $location = $data['location'] ?? 'Online';
        }
    } else {
        // Handle Form Data / Multipart
        $seller_id = $_POST['seller_id'] ?? null;
        $name = $_POST['name'] ?? null;
        $description = $_POST['description'] ?? null;
        $price = $_POST['price'] ?? null;
        $category = $_POST['category'] ?? null;
        $stock = $_POST['stock'] ?? null;
        $condition = $_POST['condition'] ?? 'new';
        $location = $_POST['location'] ?? 'Online';
        $colors = $_POST['colors'] ?? null; // e.g., comma-separated or JSON string

        // Handle File Upload
        $target_dir = "uploads/products/";
        if (!file_exists($target_dir)) {
            mkdir($target_dir, 0777, true);
        }

        $uploaded_images = [];

        // 1. Handle Main Image (Legacy 'image' field)
        if (isset($_FILES["image"]) && $_FILES["image"]["error"] == 0) {
            $fileName = time() . '_' . basename($_FILES["image"]["name"]);
            $target_file = $target_dir . $fileName;
            if (move_uploaded_file($_FILES["image"]["tmp_name"], $target_file)) {
                $image_url = 'http://localhost/w_backend/' . $target_file;
                $uploaded_images[] = $image_url;
            }
        }

        // 2. Handle Multiple Images ('images[]')
        if (isset($_FILES["images"])) {
            $total_files = count($_FILES["images"]["name"]);
            for ($i = 0; $i < $total_files; $i++) {
                if ($_FILES["images"]["error"][$i] == 0) {
                     $fileName = time() . '_' . $i . '_' . basename($_FILES["images"]["name"][$i]);
                     $target_file = $target_dir . $fileName;
                     if (move_uploaded_file($_FILES["images"]["tmp_name"][$i], $target_file)) {
                         $uploaded_images[] = 'http://localhost/w_backend/' . $target_file;
                     }
                }
            }
        }

        // Use the first image as the main image if not already set
        if (!$image_url && count($uploaded_images) > 0) {
            $image_url = $uploaded_images[0];
        }

        $images_json = json_encode($uploaded_images);
        
        // Ensure colors is properly formatted if needed, or just store as string
        // If frontend sends array, encode it. If string, keep it.
    }

    if ($seller_id && $name && $price) {
        $sql = "INSERT INTO products (seller_id, name, description, price, category, stock, image, images, `condition`, location, colors) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$seller_id, $name, $description, $price, $category, $stock, $image_url, $images_json, $condition, $location, $colors]);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'Missing required fields']);
    }
}
