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

// Get Profile (GET)
if ($method === 'GET') {
    $user_id = $_GET['user_id'] ?? null;
    if (!$user_id) {
        http_response_code(400);
        echo json_encode(['error' => 'User ID required']);
        exit;
    }

    $stmt = $pdo->prepare("SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();

    if ($user) {
        echo json_encode($user);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'User not found']);
    }
}

// Update Profile (POST - for file upload support)
if ($method === 'POST') {
    $user_id = $_POST['user_id'] ?? null;
    
    if (!$user_id) {
        http_response_code(400);
        echo json_encode(['error' => 'User ID required']);
        exit;
    }

    // Handle File Upload
    $avatar_url = null;
    if (isset($_FILES['avatar']) && $_FILES['avatar']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = __DIR__ . '/uploads/avatars/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $fileName = time() . '_' . basename($_FILES['avatar']['name']);
        $targetPath = $uploadDir . $fileName;

        if (move_uploaded_file($_FILES['avatar']['tmp_name'], $targetPath)) {
            // URL to access the file
            $avatar_url = 'http://localhost/w_backend/uploads/avatars/' . $fileName;
        }
    }

    // Update DB
    $sql = "UPDATE users SET ";
    $params = [];
    $updates = [];

    if (isset($_POST['name'])) {
        $updates[] = "name = ?";
        $params[] = $_POST['name'];
    }

    if (isset($_POST['email'])) {
        $updates[] = "email = ?";
        $params[] = $_POST['email'];
    }

    if ($avatar_url) {
        $updates[] = "avatar = ?";
        $params[] = $avatar_url;
    }
    
    // Check if password update is requested
    if (isset($_POST['password']) && !empty($_POST['password'])) {
        $updates[] = "password = ?";
        $params[] = password_hash($_POST['password'], PASSWORD_DEFAULT);
    }

    if (empty($updates)) {
        echo json_encode(['success' => true, 'message' => 'No changes made']);
        exit;
    }

    $sql .= implode(", ", $updates);
    $sql .= " WHERE id = ?";
    $params[] = $user_id;

    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        // Fetch updated user
        $stmt = $pdo->prepare("SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?");
        $stmt->execute([$user_id]);
        $updatedUser = $stmt->fetch();
        
        echo json_encode(['success' => true, 'user' => $updatedUser]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
