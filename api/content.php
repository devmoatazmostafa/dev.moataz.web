<?php
// Content API for the local PHP development server.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond($status, $data) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'POST') {
    header('Allow: GET, POST');
    respond(405, ['ok' => false, 'message' => 'Method not allowed']);
}

$file = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'content.json';
$incoming = null;
if ($method === 'POST') {
    // النشر للأدمن فقط: Supabase يتحقق من التوكن و RLS ترجع صف صاحبه بس
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    $rows = null;
    if (preg_match('/^Bearer [A-Za-z0-9._-]+$/', $auth)) {
        $context = stream_context_create(['http' => ['timeout' => 10, 'header' =>
            "apikey: sb_publishable_5xzGV__pQnheD2rREyNH7g_wHHjqofX\r\nAuthorization: $auth"]]);
        $body = @file_get_contents('https://tpezlklcikdcoahwvfsp.supabase.co/rest/v1/profiles?select=role', false, $context);
        $rows = $body === false ? null : json_decode($body, true);
    }
    if (($rows[0]['role'] ?? '') !== 'admin') {
        respond(403, ['ok' => false, 'message' => 'Admins only']);
    }
    $raw = file_get_contents('php://input', false, null, 0, 8388609);
    if ($raw === false || strlen($raw) > 8388608) {
        respond(413, ['ok' => false, 'message' => 'Content too large']);
    }
    $incoming = json_decode($raw);
    if (!is_object($incoming) || ($incoming->version ?? null) !== 1 ||
        !isset($incoming->pages) || !is_object($incoming->pages) ||
        !property_exists($incoming, 'navigation') ||
        ($incoming->navigation !== null && !is_array($incoming->navigation)) ||
        !isset($incoming->sections) || !is_array($incoming->sections)) {
        respond(400, ['ok' => false, 'message' => 'Invalid content document']);
    }
}

$handle = null;
try {
    $handle = fopen($file, 'c+');
    if (!$handle || !flock($handle, $method === 'POST' ? LOCK_EX : LOCK_SH)) {
        throw new RuntimeException('Cannot open content');
    }
    rewind($handle);
    $previous = stream_get_contents($handle);
    if ($previous === false) throw new RuntimeException('Cannot read content');
    if ($method === 'GET') {
        $result = json_decode($previous);
        if (!is_object($result) || ($result->version ?? null) !== 1) {
            throw new RuntimeException('Invalid stored content');
        }
    } else {
        $encoded = json_encode($incoming, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($encoded === false) throw new RuntimeException('Cannot encode content');
        $backupDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'backups' . DIRECTORY_SEPARATOR .
            'content-' . date('Ymd-His') . '-' . bin2hex(random_bytes(3));
        if (!is_dir($backupDir) && !mkdir($backupDir, 0775, true)) {
            throw new RuntimeException('Cannot create backup');
        }
        if (file_put_contents($backupDir . DIRECTORY_SEPARATOR . 'content.json', $previous) === false) {
            throw new RuntimeException('Cannot save backup');
        }
        rewind($handle);
        if (!ftruncate($handle, 0)) throw new RuntimeException('Cannot update content');
        $written = 0;
        while ($written < strlen($encoded)) {
            $count = fwrite($handle, substr($encoded, $written));
            if ($count === false || $count === 0) throw new RuntimeException('Cannot write content');
            $written += $count;
        }
        fflush($handle);
        $result = ['ok' => true];
    }
    flock($handle, LOCK_UN);
    fclose($handle);
} catch (Throwable $error) {
    if (is_resource($handle)) {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
    respond(500, ['ok' => false, 'message' => 'Content storage unavailable']);
}
respond(200, $result);
