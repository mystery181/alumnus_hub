-- =====================================================================
-- AlumnusHub Seed Sample Data
-- =====================================================================

USE `alumnushub_db`;

-- Insert Core Users
INSERT INTO `users` (`user_id`, `name`, `email`, `password_hash`, `role`, `department`, `batch_year`, `avatar_url`) VALUES
('usr_admin_1', 'Dr. Arvind Kumar Sharma', 'admin@alumnus.edu', SHA2('admin123', 256), 'admin', 'Computer Science & Applications', '2010', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'),
('usr_alumni_1', 'Aman Verma', 'alumni@tech.com', SHA2('password123', 256), 'alumni', 'BCA', '2021', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80'),
('usr_alumni_2', 'Pooja Trivedi', 'pooja.t@cloudcorp.com', SHA2('password123', 256), 'alumni', 'BCA', '2020', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'),
('usr_student_1', 'Ayush Saxena', 'student@alumnus.edu', SHA2('password123', 256), 'student', 'BCA', '2026', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80');

-- Insert Alumni Profile Extensions
INSERT INTO `alumni_profiles` (`alumni_id`, `user_id`, `company`, `designation`, `domain`, `location`, `bio`, `sessions_count`) VALUES
('alm_1', 'usr_alumni_1', 'Google', 'Senior Software Engineer', 'Artificial Intelligence & ML', 'Bengaluru', 'BCA 2021 Alum guiding on tech interviews.', 19),
('alm_2', 'usr_alumni_2', 'Microsoft', 'Cloud Solution Architect', 'Cloud & DevOps', 'Hyderabad', 'Cloud architect eager to assist in DevOps.', 24);

-- Insert Student Profile Extension
INSERT INTO `student_profiles` (`student_id`, `user_id`, `roll_number`, `current_semester`, `interests`) VALUES
('stu_1', 'usr_student_1', 'BCA/2024/042', 'Semester 5', 'Full Stack Web Development, AI/ML');

-- Insert Sample Events
INSERT INTO `events` (`event_id`, `title`, `category`, `badge`, `event_date`, `event_time`, `mode`, `venue`, `meet_link`, `speaker_name`, `speaker_role`, `summary`) VALUES
('evt_1', 'Tech Talk: Cracking Tier-1 Tech Interviews & System Design', 'Tech Talk', 'Upcoming Live', '2026-10-05', '06:30 PM - 08:00 PM IST', 'Virtual (Google Meet)', 'Online Conference Room 1', 'https://meet.google.com/alm-bca-tech', 'Aman Verma', 'Senior Software Engineer @ Google (BCA 2021)', 'DSA mastery and system design rounds from a Google alumnus.'),
('evt_2', 'Hands-on Workshop: Building & Deploying Microservices on AWS', 'Workshop', 'Hands-on Lab', '2026-10-12', '02:00 PM - 05:00 PM IST', 'Hybrid', 'Lab 3 & Online', 'https://meet.google.com/alm-aws-cloud', 'Rohit Srivastava', 'Full Stack Lead Engineer @ Amazon', 'Docker containerization and AWS deployment.');

-- Insert Verified Donations
INSERT INTO `donations` (`donation_id`, `donor_name`, `amount`, `purpose`, `payment_method`, `transaction_ref`, `receipt_number`, `donation_date`, `donor_message`) VALUES
('TXN-ALM-89211', 'Rajesh K. Gupta', 50000.00, 'Computer Lab Infrastructure', 'UPI / QR Code', 'UPI-REF-9921', 'REC-2026-0941', '2026-09-18', 'Proud to support modern GPUs and hardware.'),
('TXN-ALM-89212', 'Neha Chawla', 25000.00, 'Student Merit Scholarships', 'Credit Card', 'CARD-REF-8842', 'REC-2026-0938', '2026-09-15', 'Supporting young talent in computing.');
