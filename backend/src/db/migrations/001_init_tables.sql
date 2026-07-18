-- =============================================================
-- Migration 001 — Create core tables
-- Run order: first
-- =============================================================

-- Drop in reverse-dependency order so re-runs are safe
DROP TABLE IF EXISTS student_profiles;
DROP TABLE IF EXISTS users;

-- -------------------------------------------------------------
-- Table: users
-- Stores authentication credentials.
-- password_hash is stored (never plaintext) — hashing is done
-- in the application layer with bcrypt before this table is touched.
-- -------------------------------------------------------------
CREATE TABLE users (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  email       VARCHAR(255)    NOT NULL,
  password_hash TEXT          NOT NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- -------------------------------------------------------------
-- Table: student_profiles
-- One-to-one with users (via user_id FK).
-- GPA is stored as DECIMAL(3,2) and further validated by a trigger
-- in migration 002 so the database itself enforces the 0.0–4.0 rule,
-- not just the application layer.
-- -------------------------------------------------------------
CREATE TABLE student_profiles (
  id              INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id         INT UNSIGNED    NOT NULL,
  school          VARCHAR(255)    NOT NULL,
  grade           VARCHAR(20)     NOT NULL,
  gpa             DECIMAL(3,2)    NOT NULL,
  career_interest VARCHAR(100)    NOT NULL,
  created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY uq_profiles_user (user_id)   -- one profile per user
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
