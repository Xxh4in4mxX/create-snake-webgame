<?php
// Debug mode
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Connect to MySQL
$pdo = new PDO("mysql:host=localhost;dbname=snake_game", "root", "");

// Get JSON input
$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['username']) || !isset($data['score'])) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid input"]);
    exit;
}

$username = htmlspecialchars(trim($data['username']));
$score = intval($data['score']);

// Optional: reject out-of-range scores (e.g. above 500)
if ($score < 0 || $score > 500) {
    http_response_code(403);
    echo json_encode(["error" => "Score not allowed"]);
    exit;
}

// Insert into DB
$stmt = $pdo->prepare("INSERT INTO leaderboard (username, score) VALUES (?, ?)");
$stmt->execute([$username, $score]);

echo json_encode(["success" => true]);
?>

