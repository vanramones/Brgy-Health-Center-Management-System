-- Database: BHCMS
-- These tables are auto-created when the backend starts (server.js).
-- This file is for reference only.

-- ══════════════════════════════════
-- APPOINTMENTS TABLE
-- ══════════════════════════════════
CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  appointment_id VARCHAR(20) NOT NULL UNIQUE,
  patient VARCHAR(255) NOT NULL,
  patient_email VARCHAR(255) DEFAULT '',
  service VARCHAR(255) NOT NULL,
  date VARCHAR(50) NOT NULL,
  time VARCHAR(20) NOT NULL,
  notes TEXT DEFAULT NULL,
  status ENUM('Scheduled', 'In Progress', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ══════════════════════════════════
-- RESIDENTS TABLE
-- ══════════════════════════════════
CREATE TABLE IF NOT EXISTS residents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fullname VARCHAR(255) NOT NULL,
  age INT NOT NULL,
  gender ENUM('Male', 'Female') NOT NULL,
  contact VARCHAR(50) DEFAULT '',
  address VARCHAR(500) DEFAULT '',
  status ENUM('Active', 'Inactive') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ══════════════════════════════════
-- MEDICINES TABLE
-- ══════════════════════════════════
CREATE TABLE IF NOT EXISTS medicines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) DEFAULT '',
  quantity INT NOT NULL DEFAULT 0,
  unit VARCHAR(50) DEFAULT 'pcs',
  expiry_date VARCHAR(50) DEFAULT '',
  description TEXT DEFAULT NULL,
  status ENUM('Available', 'Low Stock', 'Out of Stock') DEFAULT 'Available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
