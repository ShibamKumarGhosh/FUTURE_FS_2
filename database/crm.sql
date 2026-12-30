
-- =========================================
-- ClientSphere CRM Database
-- =========================================

CREATE DATABASE IF NOT EXISTS clientsphere_db;

USE clientsphere_db;

-- Leads Table
CREATE TABLE IF NOT EXISTS leads (
    id INT AUTO_INCREMENT PRIMARY KEY,

    client_name VARCHAR(100) NOT NULL,

    client_email VARCHAR(150) NOT NULL,

    client_phone VARCHAR(20) NOT NULL,

    lead_source VARCHAR(50) NOT NULL,

    lead_status ENUM(
        'New',
        'Contacted',
        'Converted'
    ) DEFAULT 'New',

    follow_up_date DATE NULL,

    lead_notes TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

-- Sample Data
INSERT INTO leads (
    client_name,
    client_email,
    client_phone,
    lead_source,
    lead_status,
    follow_up_date,
    lead_notes
) VALUES
(
    'Rahul Kumar',
    'rahul@gmail.com',
    '9876543210',
    'Website',
    'New',
    '2027-01-05',
    'Interested in our services'
),
(
    'Amit Sharma',
    'amit@gmail.com',
    '9876543211',
    'Facebook',
    'Contacted',
    '2027-01-07',
    'Follow up next week'
),
(
    'Soumya Paul',
    'soumya@gmail.com',
    '9876543212',
    'Referral',
    'Converted',
    '2027-01-10',
    'Successfully converted'
);

-- View Leads
SELECT * FROM leads;
