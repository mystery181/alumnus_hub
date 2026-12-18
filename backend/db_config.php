<?php
/**
 * Database Connection Configuration (MySQL / XAMPP)
 */
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "alumnushub_db";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    // Graceful fallback message if MySQL is not running
}
