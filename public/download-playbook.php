<?php
$file = __DIR__ . '/playbook.pdf';
if (!is_file($file)) {
  http_response_code(404);
  exit('File not found');
}
header('Content-Type: application/pdf');
header('Content-Disposition: attachment; filename="ALIAS-Playbook.pdf"');
header('Content-Length: ' . filesize($file));
header('Cache-Control: no-store, no-cache, must-revalidate');
readfile($file);
