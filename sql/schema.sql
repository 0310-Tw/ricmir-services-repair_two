CREATE DATABASE IF NOT EXISTS community_service_booking;
USE community_service_booking;

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS booking_status;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    estimated_duration_minutes INT NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE booking_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    status_name VARCHAR(30) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    service_id INT NOT NULL,
    status_id INT NOT NULL,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_bookings_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_bookings_service
        FOREIGN KEY (service_id) REFERENCES services(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_bookings_status
        FOREIGN KEY (status_id) REFERENCES booking_status(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

INSERT INTO booking_status (status_name)
VALUES ('Scheduled'), ('Completed'), ('Cancelled');

INSERT INTO users (id, full_name, email, phone)
VALUES (1, 'Default Resident', 'resident@example.com', '876-000-0000');

INSERT INTO services (name, description, price, estimated_duration_minutes, is_available)
VALUES
('Plumbing Repair', 'Fix leaking pipes and minor plumbing issues.', 120.00, 90, TRUE),
('Electrical Inspection', 'Residential electrical safety inspection.', 180.00, 60, TRUE),
('Waste Collection Request', 'Special household waste collection service.', 75.00, 45, TRUE),
('Home Cleaning Support', 'General cleaning assistance for residents.', 150.00, 120, TRUE);