-- =====================================================================
-- AlumnusHub Database Schema
-- University Alumni & Mentorship Portal - University of Allahabad
-- Target DBMS: MySQL / MariaDB (Compatible with XAMPP phpMyAdmin)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `alumnushub_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `alumnushub_db`;

-- Table: Roles
CREATE TABLE IF NOT EXISTS `roles` (
  `role_id` INT AUTO_INCREMENT PRIMARY KEY,
  `role_name` VARCHAR(50) NOT NULL UNIQUE,
  `description` VARCHAR(255)
) ENGINE=InnoDB;

INSERT IGNORE INTO `roles` (`role_id`, `role_name`, `description`) VALUES
(1, 'admin', 'Institutional administrator with complete audit privileges'),
(2, 'alumni', 'Graduated alumnus eligible to mentor, post events and donate'),
(3, 'student', 'Enrolled student eligible to browse events and book mentorship');

-- Table: Users (Core Authentication)
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` VARCHAR(64) PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'alumni', 'student') NOT NULL,
  `department` VARCHAR(80) NOT NULL,
  `batch_year` VARCHAR(10) NOT NULL,
  `avatar_url` VARCHAR(500),
  `phone` VARCHAR(30),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table: Alumni Profiles
CREATE TABLE IF NOT EXISTS `alumni_profiles` (
  `alumni_id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `company` VARCHAR(150) NOT NULL,
  `designation` VARCHAR(120) NOT NULL,
  `domain` VARCHAR(100) NOT NULL,
  `location` VARCHAR(100),
  `linkedin_url` VARCHAR(300),
  `bio` TEXT,
  `available_for_mentorship` BOOLEAN DEFAULT TRUE,
  `sessions_count` INT DEFAULT 0,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Table: Student Profiles
CREATE TABLE IF NOT EXISTS `student_profiles` (
  `student_id` VARCHAR(64) PRIMARY KEY,
  `user_id` VARCHAR(64) NOT NULL,
  `roll_number` VARCHAR(50) NOT NULL UNIQUE,
  `current_semester` VARCHAR(30) DEFAULT 'Semester 5',
  `interests` TEXT,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Table: Events
CREATE TABLE IF NOT EXISTS `events` (
  `event_id` VARCHAR(64) PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(60) NOT NULL,
  `badge` VARCHAR(60),
  `event_date` DATE NOT NULL,
  `event_time` VARCHAR(50) NOT NULL,
  `mode` VARCHAR(80) NOT NULL,
  `venue` VARCHAR(200) NOT NULL,
  `meet_link` VARCHAR(300),
  `speaker_name` VARCHAR(120) NOT NULL,
  `speaker_role` VARCHAR(200) NOT NULL,
  `summary` TEXT NOT NULL,
  `agenda` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table: Mentorship Sessions
CREATE TABLE IF NOT EXISTS `mentorship_sessions` (
  `session_id` VARCHAR(64) PRIMARY KEY,
  `mentor_id` VARCHAR(64) NOT NULL,
  `student_id` VARCHAR(64) NOT NULL,
  `topic` VARCHAR(255) NOT NULL,
  `domain` VARCHAR(100) NOT NULL,
  `session_date` DATE NOT NULL,
  `time_slot` VARCHAR(60) NOT NULL,
  `status` ENUM('Requested', 'Confirmed', 'Completed', 'Cancelled') DEFAULT 'Confirmed',
  `meet_url` VARCHAR(300),
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`mentor_id`) REFERENCES `users`(`user_id`),
  FOREIGN KEY (`student_id`) REFERENCES `users`(`user_id`)
) ENGINE=InnoDB;

-- Table: Donations
CREATE TABLE IF NOT EXISTS `donations` (
  `donation_id` VARCHAR(64) PRIMARY KEY,
  `donor_name` VARCHAR(120) NOT NULL,
  `donor_email` VARCHAR(160),
  `amount` DECIMAL(10,2) NOT NULL,
  `purpose` VARCHAR(150) NOT NULL,
  `payment_method` VARCHAR(80) NOT NULL,
  `transaction_ref` VARCHAR(100) NOT NULL,
  `receipt_number` VARCHAR(100) NOT NULL UNIQUE,
  `donation_date` DATE NOT NULL,
  `status` VARCHAR(50) DEFAULT 'Completed',
  `donor_message` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
