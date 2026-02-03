Copy-Item -Path ".\backend\orders.php" -Destination "C:\xampp\htdocs\w_backend\orders.php" -Force
Copy-Item -Path ".\backend\profile.php" -Destination "C:\xampp\htdocs\w_backend\profile.php" -Force
Copy-Item -Path ".\backend\messages.php" -Destination "C:\xampp\htdocs\w_backend\messages.php" -Force
Write-Host "Deployed updated backend files."
