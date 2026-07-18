-- =============================================================
-- Migration 002 — Stored Procedures, Functions, and Triggers
-- Run order: second (after 001_init_tables.sql)
-- =============================================================

-- MySQL requires DELIMITER to change the statement terminator so that
-- the semicolons inside procedure bodies are not treated as end-of-statement
-- by the CLI client. When running via mysql2 in Node.js we use
-- multipleStatements:true and the custom delimiter is not needed,
-- but we keep the DELIMITER blocks here for clarity when running manually.

DELIMITER $$

-- =============================================================
-- TRIGGERS — OOP Note: triggers enforce business rules at the DB
-- layer, demonstrating separation of concerns. The application never
-- manually sets updated_at; the trigger handles it automatically.
-- =============================================================

-- Trigger 1: Maintain updated_at on users table
-- Note: MySQL's ON UPDATE CURRENT_TIMESTAMP handles simple cases, but
-- a BEFORE UPDATE trigger is added here explicitly per the assignment
-- requirement to demonstrate triggers on both tables.
DROP TRIGGER IF EXISTS trg_users_before_update $$
CREATE TRIGGER trg_users_before_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
  SET NEW.updated_at = CURRENT_TIMESTAMP;
END $$

-- Trigger 2: Maintain updated_at on student_profiles table
DROP TRIGGER IF EXISTS trg_profiles_before_update $$
CREATE TRIGGER trg_profiles_before_update
BEFORE UPDATE ON student_profiles
FOR EACH ROW
BEGIN
  SET NEW.updated_at = CURRENT_TIMESTAMP;
END $$

-- Trigger 3: Validate GPA range on INSERT into student_profiles.
-- Design choice: enforcing GPA at the DB level (not just in app code)
-- means the constraint holds even if data is inserted via a DB admin tool,
-- another microservice, or a future migration script — the DB is the
-- single source of truth for this rule.
DROP TRIGGER IF EXISTS trg_profiles_validate_gpa_insert $$
CREATE TRIGGER trg_profiles_validate_gpa_insert
BEFORE INSERT ON student_profiles
FOR EACH ROW
BEGIN
  IF NEW.gpa < 0.00 OR NEW.gpa > 4.00 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'GPA must be between 0.00 and 4.00';
  END IF;
END $$

-- Trigger 4: Validate GPA range on UPDATE into student_profiles.
DROP TRIGGER IF EXISTS trg_profiles_validate_gpa_update $$
CREATE TRIGGER trg_profiles_validate_gpa_update
BEFORE UPDATE ON student_profiles
FOR EACH ROW
BEGIN
  IF NEW.gpa < 0.00 OR NEW.gpa > 4.00 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'GPA must be between 0.00 and 4.00';
  END IF;
END $$


-- =============================================================
-- STORED PROCEDURES — all application INSERTs and SELECTs for
-- these two flows go through these procedures. Application code
-- only calls CALL sp_name(...); it never writes raw INSERT/SELECT.
-- =============================================================

-- Procedure 1: Register a new user (insert into users)
DROP PROCEDURE IF EXISTS sp_register_user $$
CREATE PROCEDURE sp_register_user(
  IN  p_email         VARCHAR(255),
  IN  p_password_hash TEXT
)
BEGIN
  -- Insert the new user; if the email already exists the UNIQUE constraint
  -- raises error 1062 which the application catches and maps to HTTP 409.
  INSERT INTO users (email, password_hash)
  VALUES (p_email, p_password_hash);

  -- Return the newly created row so the caller has the id and timestamps
  SELECT id, email, created_at
  FROM   users
  WHERE  id = LAST_INSERT_ID();
END $$


-- Procedure 2: Fetch a user by email (used during login)
DROP PROCEDURE IF EXISTS sp_get_user_by_email $$
CREATE PROCEDURE sp_get_user_by_email(
  IN p_email VARCHAR(255)
)
BEGIN
  SELECT id, email, password_hash, created_at
  FROM   users
  WHERE  email = p_email
  LIMIT  1;
END $$


-- Procedure 3: Create a student profile
DROP PROCEDURE IF EXISTS sp_create_student_profile $$
CREATE PROCEDURE sp_create_student_profile(
  IN p_user_id        INT UNSIGNED,
  IN p_school         VARCHAR(255),
  IN p_grade          VARCHAR(20),
  IN p_gpa            DECIMAL(3,2),
  IN p_career_interest VARCHAR(100)
)
BEGIN
  -- The GPA validation trigger fires here before the INSERT completes.
  INSERT INTO student_profiles (user_id, school, grade, gpa, career_interest)
  VALUES (p_user_id, p_school, p_grade, p_gpa, p_career_interest);

  SELECT id, user_id, school, grade, gpa, career_interest, created_at
  FROM   student_profiles
  WHERE  id = LAST_INSERT_ID();
END $$


-- Procedure 4: Fetch a student profile by user_id
DROP PROCEDURE IF EXISTS sp_get_student_profile $$
CREATE PROCEDURE sp_get_student_profile(
  IN p_user_id INT UNSIGNED
)
BEGIN
  SELECT id, user_id, school, grade, gpa, career_interest, created_at, updated_at
  FROM   student_profiles
  WHERE  user_id = p_user_id
  LIMIT  1;
END $$

DELIMITER ;
