<?php
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

$get = function ($key) use ($data) {
    $v = isset($data[$key]) ? (string) $data[$key] : '';
    return trim(mb_substr($v, 0, 4000));
};
$clean = function ($s) {
    return trim(str_replace(["\r", "\n"], ' ', (string) $s));
};

// Honeypot — bots fill hidden fields
if ($get('company_website') !== '') {
    echo json_encode(['ok' => true]);
    exit;
}

$name    = $clean($get('name'));
$phone   = $clean($get('phone'));
$email   = $clean($get('email'));
$message = $get('message');
$source  = $clean($get('source')) ?: 'Сайт';

if ($name === '' || ($phone === '' && $email === '')) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Укажите имя и телефон или e-mail.']);
    exit;
}

if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Некорректный e-mail.']);
    exit;
}

$dt = date('Y-m-d H:i:s');
$ip = $_SERVER['REMOTE_ADDR'] ?? '';

// Optional order details
$orderText = '';
if (!empty($data['order']) && is_array($data['order'])) {
    $o = $data['order'];
    $orderText .= "\n--- Заказ ---\n";
    if (!empty($o['items']) && is_array($o['items'])) {
        foreach ($o['items'] as $it) {
            $t = $clean($it['title'] ?? '');
            $q = $clean((string) ($it['quantity'] ?? ''));
            $p = $clean((string) ($it['price'] ?? ''));
            $orderText .= "• {$t} — {$q} шт × {$p}\n";
        }
    }
    if (isset($o['total']))    $orderText .= "Итого: " . $clean((string) $o['total']) . "\n";
    if (isset($o['payment']))  $orderText .= "Оплата: " . $clean((string) $o['payment']) . "\n";
    if (isset($o['delivery'])) $orderText .= "Доставка: " . $clean((string) $o['delivery']) . "\n";
    if (isset($o['address']))  $orderText .= "Адрес: " . $clean((string) $o['address']) . "\n";
}

// Guaranteed record — private CSV one level above the web root
$logFile = __DIR__ . '/../leads.csv';
$fh = @fopen($logFile, 'a');
if ($fh) {
    @fputcsv($fh, [$dt, $source, $name, $phone, $email, str_replace(["\r", "\n"], ' ', $message . ' ' . $orderText), $ip], ';');
    @fclose($fh);
}

// Email notification
$to = 'info@dpt-ural.ru';
$subject = 'Заявка с сайта D&P Tools — ' . $source;
$body =
    "Новая заявка с сайта dptc.website\n\n" .
    "Раздел: {$source}\n" .
    "Имя: {$name}\n" .
    ($phone !== '' ? "Телефон: {$phone}\n" : '') .
    ($email !== '' ? "E-mail: {$email}\n" : '') .
    ($message !== '' ? "\nСообщение:\n{$message}\n" : '') .
    $orderText .
    "\nДата: {$dt}\nIP: {$ip}\n";

$fromEmail = 'noreply@dptc.website';
$headers = [
    'From: D&P Tools <' . $fromEmail . '>',
    'Reply-To: ' . ($email !== '' ? $email : $fromEmail),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: PHP/' . phpversion(),
];
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail($to, $encodedSubject, $body, implode("\r\n", $headers));

echo json_encode(['ok' => true, 'mailed' => (bool) $sent]);
