<?php
$allowedOrigins = [
  'https://aliasestates.site',
  'https://www.aliasestates.site',
  'http://localhost:5173',
  'http://localhost:5174',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Method not allowed']);
  exit;
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
  http_response_code(400);
  echo json_encode(['error' => 'No file uploaded']);
  exit;
}

$tmpPath = $_FILES['file']['tmp_name'];
$origName = $_FILES['file']['name'] ?? 'upload';
$size = (int)($_FILES['file']['size'] ?? 0);

if ($size <= 0 || $size > 25 * 1024 * 1024) {
  http_response_code(400);
  echo json_encode(['error' => 'File must be between 1 byte and 25 MB']);
  exit;
}

$allowedFolders = ['avatars', 'calendar', 'docs'];
$folder = $_POST['folder'] ?? 'docs';
if (!in_array($folder, $allowedFolders, true)) {
  $folder = 'docs';
}

$ownerId = preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['ownerId'] ?? 'shared');
if ($ownerId === '') $ownerId = 'shared';

$ext = '';
if ($folder === 'docs') {
  $fh = fopen($tmpPath, 'rb');
  $magic = $fh ? fread($fh, 5) : '';
  if ($fh) fclose($fh);
  if (strpos($magic, '%PDF-') !== 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid PDF file']);
    exit;
  }
  $ext = 'pdf';
} else {
  $imgInfo = @getimagesize($tmpPath);
  if (!$imgInfo || !isset($imgInfo['mime'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid image file']);
    exit;
  }
  $mimeMap = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
  ];
  if (!isset($mimeMap[$imgInfo['mime']])) {
    http_response_code(400);
    echo json_encode(['error' => 'Unsupported image format']);
    exit;
  }
  $ext = $mimeMap[$imgInfo['mime']];
}

$safeBase = preg_replace('/[^a-zA-Z0-9._-]/', '-', pathinfo($origName, PATHINFO_FILENAME));
$safeBase = trim($safeBase, '-');
if ($safeBase === '') $safeBase = 'file';
$safeBase = substr($safeBase, 0, 48);

$dir = __DIR__ . '/crm-media/' . $folder . '/' . $ownerId;
if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
  http_response_code(500);
  echo json_encode(['error' => 'Could not create storage directory']);
  exit;
}

$filename = time() . '-' . bin2hex(random_bytes(3)) . '-' . $safeBase . '.' . $ext;
$destPath = $dir . '/' . $filename;

if (!move_uploaded_file($tmpPath, $destPath)) {
  http_response_code(500);
  echo json_encode(['error' => 'Failed to save file']);
  exit;
}

$publicUrl = 'https://aliasestates.site/crm-media/' . $folder . '/' . $ownerId . '/' . $filename;
echo json_encode([
  'ok' => true,
  'url' => $publicUrl,
  'filename' => $origName,
]);
