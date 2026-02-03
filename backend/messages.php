<?php
require 'db.php';

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

// Helper to get user ID from query or body (in a real app, use session/token)
// For now, we trust the client sends sender_id
function getParam($key) {
    return isset($_GET[$key]) ? $_GET[$key] : (isset($_POST[$key]) ? $_POST[$key] : null);
}

if ($method === 'GET') {
    $action = $_GET['action'] ?? 'conversations';
    $userId = $_GET['user_id'] ?? null;

    if (!$userId) {
        echo json_encode(['error' => 'User ID required']);
        exit;
    }

    if ($action === 'conversations') {
        // Get list of conversations (unique users messaged with)
        // This is a bit complex query to get last message and unread count
        $sql = "
            SELECT 
                u.id as user_id, 
                u.name as user_name, 
                u.avatar as user_avatar,
                m.message as last_message,
                m.created_at as timestamp,
                (SELECT COUNT(*) FROM messages m2 WHERE m2.receiver_id = ? AND m2.sender_id = u.id AND m2.is_read = 0) as unread
            FROM users u
            JOIN messages m ON (m.sender_id = u.id AND m.receiver_id = ?) OR (m.receiver_id = u.id AND m.sender_id = ?)
            WHERE m.id = (
                SELECT MAX(id) 
                FROM messages m3 
                WHERE (m3.sender_id = u.id AND m3.receiver_id = ?) OR (m3.receiver_id = u.id AND m3.sender_id = ?)
            )
            ORDER BY m.created_at DESC
        ";
        
        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$userId, $userId, $userId, $userId, $userId]);
            $conversations = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($conversations);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }

    } elseif ($action === 'messages') {
        $otherId = $_GET['other_id'] ?? null;
        if (!$otherId) {
            echo json_encode(['error' => 'Other ID required']);
            exit;
        }

        // Mark as read
        $updateSql = "UPDATE messages SET is_read = 1 WHERE receiver_id = ? AND sender_id = ?";
        $pdo->prepare($updateSql)->execute([$userId, $otherId]);

        // Get messages
        $sql = "
            SELECT * FROM messages 
            WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
            ORDER BY created_at ASC
        ";
        
        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$userId, $otherId, $otherId, $userId]);
            $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($messages);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    }

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $senderId = $data['sender_id'] ?? null;
    $receiverId = $data['receiver_id'] ?? null;
    $message = $data['message'] ?? null;
    $listingId = $data['listing_id'] ?? null;

    if (!$senderId || !$receiverId || !$message) {
        echo json_encode(['error' => 'Missing required fields']);
        exit;
    }

    try {
        $sql = "INSERT INTO messages (sender_id, receiver_id, listing_id, message) VALUES (?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$senderId, $receiverId, $listingId, $message]);
        
        $newMessageId = $pdo->lastInsertId();
        
        // Return the new message
        $stmt = $pdo->prepare("SELECT * FROM messages WHERE id = ?");
        $stmt->execute([$newMessageId]);
        $newMessage = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode(['success' => true, 'message' => $newMessage]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
