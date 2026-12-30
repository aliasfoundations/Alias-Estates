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
  echo json_encode(['error' => 'No PDF file uploaded']);
  exit;
}

$tmpPath = $_FILES['file']['tmp_name'];
$origName = $_FILES['file']['name'] ?? 'document.pdf';
$size = (int)($_FILES['file']['size'] ?? 0);

if ($size <= 0 || $size > 25 * 1024 * 1024) {
  http_response_code(400);
  echo json_encode(['error' => 'File must be between 1 byte and 25 MB']);
  exit;
}

$fh = fopen($tmpPath, 'rb');
$magic = $fh ? fread($fh, 5) : '';
if ($fh) fclose($fh);
if (strpos($magic, '%PDF-') !== 0) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid PDF file']);
  exit;
}

$clientId = preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['clientId'] ?? 'general');
$docType = preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['docType'] ?? 'doc');
$safeBase = preg_replace('/[^a-zA-Z0-9._-]/', '-', pathinfo($origName, PATHINFO_FILENAME));
$safeBase = trim($safeBase, '-');
if ($safeBase === '') $safeBase = 'document';

$dir = __DIR__ . '/crm-docs/' . ($clientId ?: 'general');
if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
  http_response_code(500);
  echo json_encode(['error' => 'Could not create storage directory']);
  exit;
}

$filename = strtolower($docType ?: 'doc') . '-' . time() . '-' . $safeBase . '.pdf';
$destPath = $dir . '/' . $filename;

if (!move_uploaded_file($tmpPath, $destPath)) {
  http_response_code(500);
  echo json_encode(['error' => 'Failed to save PDF']);
  exit;
}

$publicUrl = 'https://aliasestates.site/crm-docs/' . ($clientId ?: 'general') . '/' . $filename;
echo json_encode([
  'ok' => true,
  'url' => $publicUrl,
  'filename' => $origName,
]);
