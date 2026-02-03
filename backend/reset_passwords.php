<?php
require 'db.php';

$password = 'password123';
$hash = password_hash($password, PASSWORD_BCRYPT);

echo "New hash generated: " . $hash . "<br>";

// Update admin
$stmt = $pdo->prepare("UPDATE users SET password = ? WHERE email = ?");
$stmt->execute([$hash, 'admin@whitemarket.com']);
echo "Updated admin@whitemarket.com rows: " . $stmt->rowCount() . "<br>";

// Update guest
$stmt = $pdo->prepare("UPDATE users SET password = ? WHERE email = ?");
$stmt->execute([$hash, 'guest@whitemarket.com']);
echo "Updated guest@whitemarket.com rows: " . $stmt->rowCount() . "<br>";

echo "Done.";
?>