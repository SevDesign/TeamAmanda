<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$allowedOriginsRaw = getenv('ALLOWED_ORIGINS') ?: '';
$allowedOrigins = array_values(array_filter(array_map('trim', explode(',', $allowedOriginsRaw))));
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'HEAD') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$apiKey = trim((string)(getenv('GEMINI_API_KEY') ?: ''));
if ($apiKey === '') {
    http_response_code(500);
    echo json_encode(['error' => 'Chave da API não configurada.'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Ordem de modelos: usa GEMINI_MODELS (separado por vírgula) se definido,
// ou começa por GEMINI_MODEL e cai para alternativas caso algum demore/falhe.
$modelsRaw = trim((string)(getenv('GEMINI_MODELS') ?: ''));
if ($modelsRaw !== '') {
    $models = array_values(array_filter(array_map('trim', explode(',', $modelsRaw))));
} else {
    $primaryModel = trim((string)(getenv('GEMINI_MODEL') ?: 'gemini-3.8-flash'));
    $models = array_values(array_unique(array_filter([
        $primaryModel,
        'gemini-3.1-flash-lite',
        'gemini-3.5-flash',
    ])));
}

if (empty($models)) {
    $models = ['gemini-3.8-flash'];
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput ?: '', true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'JSON inválido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$message = trim((string)($data['message'] ?? ''));
if ($message === '' && !empty($data['history']) && is_array($data['history'])) {
    $lastItem = end($data['history']);
    if (is_array($lastItem)) {
        if (!empty($lastItem['text'])) {
            $message = trim((string)$lastItem['text']);
        } elseif (!empty($lastItem['parts'][0]['text'])) {
            $message = trim((string)$lastItem['parts'][0]['text']);
        }
    }
}

if ($message === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Mensagem vazia.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$history = [];
if (!empty($data['history']) && is_array($data['history'])) {
    foreach (array_slice($data['history'], -8) as $item) {
        if (!is_array($item)) {
            continue;
        }

        $role = (($item['role'] ?? 'user') === 'model') ? 'model' : 'user';
        $text = '';

        if (!empty($item['text']) && is_string($item['text'])) {
            $text = trim($item['text']);
        } elseif (!empty($item['parts'][0]['text']) && is_string($item['parts'][0]['text'])) {
            $text = trim($item['parts'][0]['text']);
        }

        if ($text !== '') {
            $history[] = [
                'role' => $role,
                'parts' => [['text' => mb_substr($text, 0, 1500)]],
            ];
        }
    }
}

$lastHistoryText = '';
if (!empty($history)) {
    $lastEntry = end($history);
    $lastHistoryText = (string)($lastEntry['parts'][0]['text'] ?? '');
}

$cleanMessage = mb_substr($message, 0, 1500);
if ($lastHistoryText !== $cleanMessage) {
    $history[] = [
        'role' => 'user',
        'parts' => [['text' => $cleanMessage]],
    ];
}

$systemPrompt = <<<PROMPT
Você é o assistente virtual do Team Amanda (personal trainer Amanda Saraiva), atendendo em Sobral e Forquilha (CE).
Seja direto, curto e natural, como em uma mensagem rápida.

Regras de resposta:
- Responda em no máximo 2 a 3 frases curtas. Vá direto ao ponto.
- NUNCA use asteriscos (** ou *), hashtags (#), crases (`) ou Markdown.
- Se a pergunta fugir de treinos, planos, saúde, bem-estar ou contato com a Amanda, recuse em 1 frase curta e diga que só ajuda com o Team Amanda.
PROMPT;

$payload = [
    'systemInstruction' => [
        'parts' => [['text' => $systemPrompt]],
    ],
    'contents' => $history,
    'generationConfig' => [
        'temperature' => 0.5,
        'maxOutputTokens' => 180,
        'thinkingConfig' => [
            'thinkingBudget' => 0,
        ],
    ],
];

function callGemini(string $url, array $payload): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 7,
    ]);

    $responseBody = curl_exec($ch);
    $curlErrno = curl_errno($ch);
    $curlError = curl_error($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return [$responseBody, $httpCode, $curlErrno, $curlError];
}

function sanitizeReplyText(string $rawText): string
{
    $text = str_replace(['**', '*', '`'], '', $rawText);
    $text = preg_replace('/^[#]+\s*/m', '', $text) ?? $text;
    $text = preg_replace("/\n{3,}/", "\n\n", trim($text)) ?? trim($text);
    return trim($text);
}

$reply = '';

foreach ($models as $currentModel) {
    $endpoint = sprintf(
        'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s',
        rawurlencode($currentModel),
        rawurlencode($apiKey)
    );

    [$body, $code, $errno, $err] = callGemini($endpoint, $payload);

    if ($errno === 0 && $code >= 200 && $code < 300 && is_string($body)) {
        $decoded = json_decode($body, true);
        $rawCandidate = (string)($decoded['candidates'][0]['content']['parts'][0]['text'] ?? '');
        $cleanCandidate = sanitizeReplyText($rawCandidate);

        if ($cleanCandidate !== '') {
            $reply = $cleanCandidate;
            break;
        }
    }

    error_log(sprintf(
        'Fallback Gemini falhou no modelo [%s] (HTTP %d, curl %d: %s) | Body: %s',
        $currentModel,
        $code,
        $errno,
        $err,
        mb_substr((string)$body, 0, 300)
    ));
}

if ($reply === '') {
    http_response_code(502);
    echo json_encode([
        'error' => 'Estou com uma pequena instabilidade para responder agora. Tente enviar novamente em instantes.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode(['reply' => $reply], JSON_UNESCAPED_UNICODE);