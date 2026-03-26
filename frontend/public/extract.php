<?php
// Auto-setup script for Bharat World Backend
$password = $_GET['key'] ?? '';
if ($password !== 'Password@2026_GGW') {
    die("Unauthorized");
}

echo "Starting automated setup...<br>";

// We expect apps/backend/ to exist
$zipFile = __DIR__ . '/apps/backend/backend-production.zip';
$extractTo = __DIR__ . '/apps/backend/';

if (file_exists($zipFile)) {
    $zip = new ZipArchive;
    if ($zip->open($zipFile) === TRUE) {
        $zip->extractTo($extractTo);
        $zip->close();
        echo "✅ Extracted backend successfully.<br>";
        unlink($zipFile); // clean up
    } else {
        echo "❌ Failed to open ZIP file.<br>";
    }
} else {
    echo "⚠️ ZIP file not found, skipping extraction.<br>";
}

// Run commands via shell_exec to setup environment without human SSH intervention
$cmd = 'cd ' . escapeshellarg($extractTo) . ' && export PATH=$PATH:/usr/local/bin:/opt/cpanel/ea-nodejs20/bin:/opt/cpanel/ea-nodejs22/bin && npm install --production 2>&1 && npx sequelize-cli db:migrate 2>&1';
$output = shell_exec($cmd);

echo "<pre>Command Output:\n" . htmlspecialchars($output) . "</pre>";

echo "✅ Setup complete. You can delete this file now.";
?>
