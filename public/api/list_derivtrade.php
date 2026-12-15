<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$baseDir = realpath(__DIR__ . '/../../Derivtrade2026');
$baseUrl = 'https://lovetoshopmall.com/Derivtrade2026';

if (!$baseDir || !is_dir($baseDir)) {
    http_response_code(404);
    echo json_encode(['error' => 'Derivtrade2026 directory not found']);
    exit;
}

$rel = isset($_GET['path']) ? str_replace('\\', '/', $_GET['path']) : '';
$rel = trim($rel, '/');

// Prevent directory traversal
if (strpos($rel, '..') !== false || strpos($rel, "\0") !== false) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid path']);
    exit;
}

$targetDir = $rel === '' ? $baseDir : realpath($baseDir . '/' . $rel);
if (!$targetDir || !is_dir($targetDir) || strpos($targetDir, $baseDir) !== 0) {
    http_response_code(404);
    echo json_encode(['error' => 'Folder not found']);
    exit;
}

// Hide sensitive files & dotfiles
$hiddenPattern = '/(^\.|^db[A-Z_]|config|secret|pass|cred|token|\.env|\.sql$|\.bak$|\.pem$|\.key$|\.ppk$|\.zip$|\.rar$|\.tar$|\.gz$|^bug|^plan|^prompt|^mywork)/i';
$allowedExts = ['html', 'htm', 'php', 'js', 'css', 'json', 'md', 'txt', 'svg', 'png', 'jpg', 'jpeg', 'webp'];

$entries = @scandir($targetDir);
if ($entries === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Unable to read directory']);
    exit;
}

$folders = [];
$files = [];
$hasIndex = false;

foreach ($entries as $name) {
    if ($name === '.' || $name === '..') continue;
    if ($name[0] === '.') continue;

    $fullPath = $targetDir . '/' . $name;
    $itemRel = $rel === '' ? $name : ($rel . '/' . $name);
    $encodedRel = implode('/', array_map('rawurlencode', explode('/', $itemRel)));

    if (is_dir($fullPath)) {
        $subEntries = @scandir($fullPath);
        $subCount = 0;
        $subHasIndex = false;
        if (is_array($subEntries)) {
            foreach ($subEntries as $se) {
                if ($se === '.' || $se === '..' || $se[0] === '.') continue;
                $subCount++;
                if (strtolower($se) === 'index.html' || strtolower($se) === 'index.php') {
                    $subHasIndex = true;
                }
            }
        }
        $folders[] = [
            'name' => $name,
            'type' => 'folder',
            'path' => $itemRel,
            'url' => $baseUrl . '/' . $encodedRel . '/',
            'count' => $subCount,
            'hasIndex' => $subHasIndex,
            'mtime' => @filemtime($fullPath) ?: 0,
        ];
    } elseif (is_file($fullPath)) {
        if (preg_match($hiddenPattern, $name)) continue;
        $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if (!in_array($ext, $allowedExts, true)) continue;
        if (strtolower($name) === 'index.html' || strtolower($name) === 'index.php') {
            $hasIndex = true;
        }
        $files[] = [
            'name' => $name,
            'type' => 'file',
            'ext' => $ext,
            'path' => $itemRel,
            'url' => $baseUrl . '/' . $encodedRel,
            'size' => @filesize($fullPath) ?: 0,
            'mtime' => @filemtime($fullPath) ?: 0,
        ];
    }
}

usort($folders, function ($a, $b) {
    return strcasecmp($a['name'], $b['name']);
});
usort($files, function ($a, $b) {
    return strcasecmp($a['name'], $b['name']);
});

echo json_encode([
    'baseUrl' => $baseUrl,
    'path' => $rel,
    'hasIndex' => $hasIndex,
    'folderUrl' => $rel === '' ? ($baseUrl . '/') : ($baseUrl . '/' . implode('/', array_map('rawurlencode', explode('/', $rel))) . '/'),
    'items' => array_merge($folders, $files),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
