<?php
require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

$cacheFile = CACHE_FILE;
$ttl       = CACHE_TTL;

// Serve cached response if it is still fresh
if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < $ttl) {
    $cached = @file_get_contents($cacheFile);
    if ($cached !== false) {
        echo $cached;
        exit;
    }
    // Cache unreadable — fall through to fetch fresh data
}

// Search queries — 3 articles each × 4 searches = up to 12 unique articles
$searches = [
    'Brexit',
    'rejoin EU',
    'European Union UK politics',
    'UK Europe relations',
];

$articles  = [];
$seenUuids = [];
$fetchFailed = false;

foreach ($searches as $search) {
    $params = http_build_query([
        'api_token' => NEWSAPI_KEY,
        'search'    => $search,
        'language'  => 'en',
        'limit'     => 3,
        'sort'      => 'published_at',
    ]);

    $url      = 'https://api.thenewsapi.com/v1/news/top?' . $params;
    $response = briturnFetch($url);

    if ($response === false) {
        $fetchFailed = true;
        continue;
    }

    $data = json_decode($response, true);

    if (!isset($data['data']) || !is_array($data['data'])) {
        continue;
    }

    foreach ($data['data'] as $article) {
        if (empty($article['uuid']) || in_array($article['uuid'], $seenUuids)) {
            continue;
        }
        $seenUuids[] = $article['uuid'];
        $articles[]  = $article;
    }
}

if (!empty($articles)) {
    // Sort all articles by published_at descending
    usort($articles, function ($a, $b) {
        return strcmp($b['published_at'] ?? '', $a['published_at'] ?? '');
    });

    $result = json_encode(['data' => $articles]);
    if ($result === false) {
        // Encoding failure (e.g. malformed UTF-8 in article data) — strip and retry
        array_walk_recursive($articles, function (&$v) {
            if (is_string($v)) $v = mb_convert_encoding($v, 'UTF-8', 'UTF-8');
        });
        $result = json_encode(['data' => $articles]);
    }
    if ($result === false) {
        echo json_encode(['data' => [], 'error' => 'JSON encoding failed']);
        exit;
    }

    // Ensure cache directory exists and write cache (best-effort)
    $cacheDir = dirname($cacheFile);
    if (!is_dir($cacheDir)) {
        @mkdir($cacheDir, 0775, true);
    }
    if (!@file_put_contents($cacheFile, $result, LOCK_EX)) {
        // Cache write failed (e.g. directory not writable) — serve uncached but do not error
        error_log('Briturn: unable to write news cache to ' . $cacheFile);
    }

    echo $result;
} elseif (file_exists($cacheFile)) {
    // API calls failed — serve stale cache rather than returning nothing
    $cached = @file_get_contents($cacheFile);
    echo ($cached !== false) ? $cached : json_encode(['data' => [], 'error' => 'Cache unreadable and API unreachable']);
} else {
    echo json_encode([
        'data'  => [],
        'error' => $fetchFailed ? 'Failed to reach news API' : 'No articles found',
    ]);
}

/**
 * Fetch a URL using cURL (preferred) or file_get_contents as fallback.
 *
 * @param  string       $url
 * @return string|false
 */
function briturnFetch($url)
{
    if (function_exists('curl_init')) {
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL            => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 10,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_USERAGENT      => 'Briturn/1.0 (+https://briturn.com)',
        ]);
        $response = curl_exec($ch);
        $error    = curl_error($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($error || $httpCode < 200 || $httpCode >= 300) {
            return false;
        }

        return $response;
    }

    // Fallback: file_get_contents (requires allow_url_fopen = On)
    $ctx = stream_context_create([
        'http' => [
            'timeout'    => 10,
            'user_agent' => 'Briturn/1.0 (+https://briturn.com)',
        ],
        'ssl' => [
            'verify_peer' => true,
        ],
    ]);

    return @file_get_contents($url, false, $ctx);
}
