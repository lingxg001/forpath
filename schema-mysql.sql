-- Forpath MySQL 数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS forpath 
    DEFAULT CHARACTER SET utf8mb4 
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE forpath;

-- 创建用户（可选，建议为应用创建专用用户）
-- CREATE USER IF NOT EXISTS 'forpath'@'localhost' IDENTIFIED BY 'forpath123';
-- GRANT ALL PRIVILEGES ON forpath.* TO 'forpath'@'localhost';
-- FLUSH PRIVILEGES;

-- 系统会自动创建表（JPA ddl-auto: update）
-- 以下仅为初始数据示例

-- 初始角色
INSERT INTO role (id, name, description, created_time, updated_time) VALUES
(1, 'ADMIN', '系统管理员', NOW(), NOW()),
(2, 'USER', '普通用户', NOW(), NOW()),
(3, 'MANAGER', '部门经理', NOW(), NOW())
ON DUPLICATE KEY UPDATE updated_time = NOW();

-- 初始用户 (密码: admin123，BCrypt加密)
INSERT INTO user (id, username, password, real_name, email, status, created_time, updated_time) VALUES
(1, 'admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '管理员', 'admin@forpath.com', 'ACTIVE', NOW(), NOW())
ON DUPLICATE KEY UPDATE updated_time = NOW();

-- 用户角色关联
INSERT INTO user_role (user_id, role_id) VALUES
(1, 1)
ON DUPLICATE KEY UPDATE user_id = user_id;
