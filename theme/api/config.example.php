<?php
// Copy this file to config.php and fill in your API key.
// Obtain a free key at https://www.thenewsapi.com/register

define('NEWSAPI_KEY', 'YOUR_API_KEY_HERE');
define('CACHE_FILE', __DIR__ . '/cache/news.json');
define('CACHE_TTL', 3600); // seconds — refresh articles once per hour
