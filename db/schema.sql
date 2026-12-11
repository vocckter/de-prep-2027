CREATE DATABASE IF NOT EXISTS language_portal
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE language_portal;

CREATE TABLE IF NOT EXISTS courses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description VARCHAR(500) NOT NULL,
  image VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS applications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fio VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(120) NOT NULL,
  course_id INT UNSIGNED NOT NULL,
  consent TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_course FOREIGN KEY (course_id)
    REFERENCES courses(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT INTO courses (title, price, description) VALUES
('Английский · Общий',       6900.00, 'Группы 6–8 человек, 2 занятия в неделю'),
('Английский · Разговорный', 7900.00, 'Носители языка, дискуссионный формат'),
('Немецкий · Старт',         6500.00, 'Уровень A1 с нуля'),
('Испанский · Интенсив',    7200.00, 'Разговорная практика с первого урока'),
('Китайский · HSK 1',       8400.00, 'Иероглифика и тоны, малые группы');