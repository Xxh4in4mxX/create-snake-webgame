<?php
// Debug mode
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Connect to MySQL
$pdo = new PDO("mysql:host=localhost;dbname=snake_game", "root", "");

// Fetch top 3 scores
$stmt = $pdo->query("SELECT username, MAX(score) as score FROM leaderboard GROUP BY username ORDER BY score DESC LIMIT 3");

$leaderboard = [];
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $leaderboard[$row['username']] = (int) $row['score'];
}

// Return as JSON
header("Content-Type: application/json");
echo json_encode($leaderboard);
?>

