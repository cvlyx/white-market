<?php
// Helper to handle PayChangu return and redirect to Next.js frontend (Port 3000)

// Get parameters from URL (GET)
$status = $_GET['status'] ?? '';
$tx_ref = $_GET['tx_ref'] ?? $_GET['trxref'] ?? ''; // PayChangu might send trxref or tx_ref

// Attempt to extract order_id from tx_ref (Format: TX-timestamp-orderid)
$order_id = '';
if (!empty($tx_ref)) {
    $parts = explode('-', $tx_ref);
    $order_id = end($parts);
}

// Fallback if order_id passed explicitly via GET
if (empty($order_id) && isset($_GET['order_id'])) {
    $order_id = $_GET['order_id'];
}

// Construct the Frontend URL (Port 3000)
if (empty($order_id) || !is_numeric($order_id)) {
    // Fallback to orders list if no ID found or invalid
    $frontend_url = "http://localhost:3000/dashboard/orders?error=payment_verification_missing_id";
} else {
    $frontend_url = "http://localhost:3000/dashboard/orders/{$order_id}?payment_status=verify&tx_ref={$tx_ref}";
}

// Redirect to the frontend
header("Location: $frontend_url");
exit;
?>