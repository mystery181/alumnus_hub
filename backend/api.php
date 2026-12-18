<?php
/**
 * AlumnusHub - PHP REST API Endpoint (XAMPP / Apache Environment)
 * University Alumni & Mentorship Portal - University of Allahabad
 */
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'status':
        echo json_encode([
            'status' => 'online',
            'system' => 'AlumnusHub PHP Backend',
            'php_version' => phpversion(),
            'timestamp' => date('Y-m-d H:i:s')
        ]);
        break;

    case 'events':
        echo json_encode([
            ['id' => 'evt_1', 'title' => 'Cracking Tier-1 Tech Interviews', 'speaker' => 'Aman Verma (Google)'],
            ['id' => 'evt_2', 'title' => 'Building Microservices on AWS', 'speaker' => 'Rohit Srivastava (Amazon)']
        ]);
        break;

    case 'health':
    default:
        echo json_encode([
            'message' => 'AlumnusHub PHP API is operating normally.',
            'endpoints' => ['?action=status', '?action=events']
        ]);
        break;
}
