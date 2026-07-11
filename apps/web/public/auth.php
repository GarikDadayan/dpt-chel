<?php
// D&P Tools — account backend (register / login / profile / orders)
// Storage: SQLite one level above the web root.

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

session_set_cookie_params([
    'lifetime' => 60 * 60 * 24 * 30,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

function respond($code, $payload) {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function db() {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO('sqlite:' . __DIR__ . '/../dpt_data.sqlite');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec('CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            phone TEXT DEFAULT "",
            name TEXT DEFAULT "",
            password_hash TEXT NOT NULL,
            account_type TEXT DEFAULT "Юридическое лицо",
            created_at TEXT NOT NULL,
            last_login_at TEXT
        )');
        $pdo->exec('CREATE TABLE IF NOT EXISTS profiles (
            user_id INTEGER PRIMARY KEY,
            data TEXT NOT NULL DEFAULT "{}"
        )');
        $pdo->exec('CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            data TEXT NOT NULL,
            created_at TEXT NOT NULL
        )');
    }
    return $pdo;
}

function nowIso() {
    return gmdate('Y-m-d\TH:i:s\Z');
}

function safeUser(array $row) {
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'phone' => $row['phone'],
        'login' => $row['email'],
        'accountType' => $row['account_type'],
        'registeredAt' => $row['created_at'],
        'lastLoginAt' => $row['last_login_at'],
    ];
}

function currentUser() {
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare('SELECT * FROM users WHERE id = ?');
    $st->execute([(int) $_SESSION['uid']]);
    $row = $st->fetch(PDO::FETCH_ASSOC);
    return $row ?: null;
}

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);
if (!is_array($body)) $body = [];
$action = $_GET['action'] ?? ($body['action'] ?? '');
$get = function ($key) use ($body) {
    return trim(mb_substr((string) ($body[$key] ?? ''), 0, 2000));
};

try {
    switch ($action) {
        case 'register': {
            $name = $get('name');
            $email = mb_strtolower($get('email'));
            $phone = $get('phone');
            $password = (string) ($body['password'] ?? '');

            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                respond(422, ['ok' => false, 'error' => 'Укажите корректный e-mail.']);
            }
            if (mb_strlen($password) < 6) {
                respond(422, ['ok' => false, 'error' => 'Пароль должен быть не короче 6 символов.']);
            }

            $st = db()->prepare('SELECT id FROM users WHERE email = ?');
            $st->execute([$email]);
            if ($st->fetch()) {
                respond(409, ['ok' => false, 'error' => 'Пользователь с таким e-mail уже зарегистрирован. Войдите в аккаунт.']);
            }

            $st = db()->prepare('INSERT INTO users (email, phone, name, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)');
            $now = nowIso();
            $st->execute([$email, $phone, $name !== '' ? $name : $email, password_hash($password, PASSWORD_DEFAULT), $now, $now]);
            $id = (int) db()->lastInsertId();
            $_SESSION['uid'] = $id;

            $st = db()->prepare('SELECT * FROM users WHERE id = ?');
            $st->execute([$id]);
            respond(200, ['ok' => true, 'user' => safeUser($st->fetch(PDO::FETCH_ASSOC))]);
        }

        case 'login': {
            $login = mb_strtolower($get('login'));
            $password = (string) ($body['password'] ?? '');

            if ($login === '' || $password === '') {
                respond(422, ['ok' => false, 'error' => 'Введите e-mail (или телефон) и пароль.']);
            }

            $st = db()->prepare('SELECT * FROM users WHERE email = ? OR phone = ? LIMIT 1');
            $st->execute([$login, $login]);
            $row = $st->fetch(PDO::FETCH_ASSOC);

            if (!$row || !password_verify($password, $row['password_hash'])) {
                usleep(400000); // slow down brute force
                respond(401, ['ok' => false, 'error' => 'Неверный e-mail или пароль.']);
            }

            $now = nowIso();
            db()->prepare('UPDATE users SET last_login_at = ? WHERE id = ?')->execute([$now, $row['id']]);
            $row['last_login_at'] = $now;
            $_SESSION['uid'] = (int) $row['id'];
            respond(200, ['ok' => true, 'user' => safeUser($row)]);
        }

        case 'logout': {
            $_SESSION = [];
            session_destroy();
            respond(200, ['ok' => true]);
        }

        case 'me': {
            $row = currentUser();
            respond(200, ['ok' => true, 'user' => $row ? safeUser($row) : null]);
        }

        case 'profile_get': {
            $row = currentUser();
            if (!$row) respond(401, ['ok' => false, 'error' => 'Не авторизован.']);
            $st = db()->prepare('SELECT data FROM profiles WHERE user_id = ?');
            $st->execute([$row['id']]);
            $data = $st->fetchColumn();
            respond(200, ['ok' => true, 'profile' => $data ? json_decode($data, true) : null]);
        }

        case 'profile_save': {
            $row = currentUser();
            if (!$row) respond(401, ['ok' => false, 'error' => 'Не авторизован.']);
            $profile = isset($body['profile']) && is_array($body['profile']) ? $body['profile'] : [];
            $json = json_encode($profile, JSON_UNESCAPED_UNICODE);
            if (mb_strlen($json) > 60000) respond(413, ['ok' => false, 'error' => 'Слишком большой профиль.']);
            db()->prepare('INSERT INTO profiles (user_id, data) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data')
                ->execute([$row['id'], $json]);
            respond(200, ['ok' => true]);
        }

        case 'order_add': {
            $row = currentUser();
            if (!$row) respond(200, ['ok' => true, 'stored' => false]); // guests: order handled via email only
            $order = isset($body['order']) && is_array($body['order']) ? $body['order'] : null;
            if (!$order) respond(422, ['ok' => false, 'error' => 'Пустой заказ.']);
            $json = json_encode($order, JSON_UNESCAPED_UNICODE);
            if (mb_strlen($json) > 120000) respond(413, ['ok' => false, 'error' => 'Слишком большой заказ.']);
            db()->prepare('INSERT INTO orders (user_id, data, created_at) VALUES (?, ?, ?)')
                ->execute([$row['id'], $json, nowIso()]);
            respond(200, ['ok' => true, 'stored' => true]);
        }

        case 'orders_get': {
            $row = currentUser();
            if (!$row) respond(401, ['ok' => false, 'error' => 'Не авторизован.']);
            $st = db()->prepare('SELECT data FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100');
            $st->execute([$row['id']]);
            $orders = array_map(fn ($d) => json_decode($d, true), $st->fetchAll(PDO::FETCH_COLUMN));
            respond(200, ['ok' => true, 'orders' => $orders]);
        }

        default:
            respond(400, ['ok' => false, 'error' => 'Unknown action']);
    }
} catch (Throwable $e) {
    respond(500, ['ok' => false, 'error' => 'Внутренняя ошибка сервера.']);
}
