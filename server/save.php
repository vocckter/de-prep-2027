<?php
header('Content-Type: application/json; charset=utf-8');

try {
    $pdo = new PDO(
        'mysql:host=127.0.0.1;port=3307;dbname=language_portal;charset=utf8mb4',
        'root',
        '',
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Ошибка подключения к базе данных'], JSON_UNESCAPED_UNICODE);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

$fio = preg_replace('/\s+/u', ' ', trim((string)($data['fio'] ?? '')));
$phone = trim((string)($data['phone'] ?? ''));
$email = trim((string)($data['email'] ?? ''));
$courseRaw = trim((string)($data['course_id'] ?? $data['course'] ?? ''));
$consent = !empty($data['consent']);

$errors = [];
if ($fio === '' || !preg_match('/^[А-Яа-яЁё\s]+$/u', $fio)) {
    $errors['fio'] = 'Только кириллица и пробелы';
}
if (!preg_match('/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/', $phone)) {
    $errors['phone'] = 'Формат +7(XXX)-XXX-XX-XX';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Некорректный e-mail';
}

$courseId = 0;
if ($courseRaw === '') {
    $errors['course'] = 'Выберите курс';
} elseif (ctype_digit($courseRaw)) {
    $courseId = (int)$courseRaw;
    $chk = $pdo->prepare('SELECT id FROM courses WHERE id = ?');
    $chk->execute([$courseId]);
    if (!$chk->fetch()) {
        $errors['course'] = 'Выбранный курс не найден';
    }
} else {
    $chk = $pdo->prepare('SELECT id FROM courses WHERE title = ?');
    $chk->execute([$courseRaw]);
    $row = $chk->fetch();
    if (!$row) {
        $errors['course'] = 'Выбранный курс не найден';
    } else {
        $courseId = (int)$row['id'];
    }
}

if (!$consent) {
    $errors['consent'] = 'Необходимо согласие на обработку данных';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errors' => $errors], JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = $pdo->prepare(
    'INSERT INTO applications (fio, phone, email, course_id, consent) VALUES (?, ?, ?, ?, ?)'
);
$stmt->execute([$fio, $phone, $email, $courseId, 1]);

echo json_encode([
    'ok' => true,
    'id' => (int)$pdo->lastInsertId(),
    'message' => 'Вы записаны! Заявка сохранена.'
], JSON_UNESCAPED_UNICODE);