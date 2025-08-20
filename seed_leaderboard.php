<?php
// Enable error display for debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Connect to MySQL
$pdo = new PDO("mysql:host=localhost;dbname=snake_game", "root", "");

// Function to generate random username
function randomUsername($length = 6)
{
    $chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    $name = '';
    for ($i = 0; $i < $length; $i++) {
        $name .= $chars[rand(0, strlen($chars) - 1)];
    }
    return 'user_' . $name;
}

// Insert 10 random users
for ($i = 0; $i < 10; $i++) {
    $username = randomUsername();
    $score = rand(5, 50); // Low scores only
    $stmt = $pdo->prepare("INSERT INTO leaderboard (username, score) VALUES (?, ?)");
    $stmt->execute([$username, $score]);
}

echo "✅ 10 users seeded successfully!";
?>

