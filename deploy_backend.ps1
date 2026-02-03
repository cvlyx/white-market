Write-Host "Deploying backend files to XAMPP htdocs..."

$source = ".\backend\*"
$dest = "C:\xampp\htdocs\w_backend\"

if (!(Test-Path -Path $dest)) {
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Write-Host "Created directory $dest"
}

$uploadsDir = Join-Path $dest "uploads\products"
if (!(Test-Path -Path $uploadsDir)) {
    New-Item -ItemType Directory -Force -Path $uploadsDir | Out-Null
    Write-Host "Created directory $uploadsDir"
}

Copy-Item -Path $source -Destination $dest -Force -Recurse

Write-Host "Deployment complete."
Write-Host "Please ensure you have refreshed your browser to see the changes."
