-- Forpath 病理科质量管理系统 - 数据库建表脚本
-- MySQL 8.0

-- 创建数据库
CREATE DATABASE IF NOT EXISTS forpath DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE forpath;

-- ==================== 用户权限模块 ====================

-- 用户表
CREATE TABLE sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    real_name VARCHAR(50) COMMENT '真实姓名',
    email VARCHAR(100) COMMENT '邮箱',
    phone VARCHAR(20) COMMENT '电话',
    avatar VARCHAR(255) COMMENT '头像',
    status VARCHAR(20) DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE-正常, INACTIVE-禁用, LOCKED-锁定',
    department VARCHAR(100) COMMENT '科室',
    position VARCHAR(50) COMMENT '职位',
    last_login_time DATETIME COMMENT '最后登录时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    INDEX idx_username (username),
    INDEX idx_status (status)
) COMMENT='系统用户表';

-- 角色表
CREATE TABLE sys_role (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    role_code VARCHAR(50) NOT NULL UNIQUE COMMENT '角色编码',
    role_name VARCHAR(50) NOT NULL COMMENT '角色名称',
    description VARCHAR(255) COMMENT '描述',
    sort_order INT DEFAULT 0 COMMENT '排序',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0
) COMMENT='角色表';

-- 权限表
CREATE TABLE sys_permission (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    permission_code VARCHAR(100) NOT NULL UNIQUE COMMENT '权限编码',
    permission_name VARCHAR(50) NOT NULL COMMENT '权限名称',
    description VARCHAR(255) COMMENT '描述',
    resource_type VARCHAR(50) COMMENT '资源类型：MENU-菜单, BUTTON-按钮, API-接口',
    resource_url VARCHAR(255) COMMENT '资源URL',
    http_method VARCHAR(50) COMMENT 'HTTP方法',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0
) COMMENT='权限表';

-- 用户角色关联表
CREATE TABLE sys_user_role (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES sys_user(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE
) COMMENT='用户角色关联表';

-- 角色权限关联表
CREATE TABLE sys_role_permission (
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES sys_permission(id) ON DELETE CASCADE
) COMMENT='角色权限关联表';

-- ==================== 系统授权与功能权限模块 ====================

-- 系统授权表（试用期限管理）
CREATE TABLE sys_license (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    license_key VARCHAR(255) NOT NULL UNIQUE COMMENT '授权密钥',
    license_type VARCHAR(20) NOT NULL COMMENT '授权类型: TRIAL-试用, STANDARD-标准版, PROFESSIONAL-专业版, ENTERPRISE-企业版',
    status VARCHAR(20) DEFAULT 'ACTIVE' COMMENT '状态: ACTIVE-有效, EXPIRED-已过期, REVOKED-已撤销, SUSPENDED-已暂停',
    start_date DATE NOT NULL COMMENT '开始日期',
    end_date DATE NOT NULL COMMENT '结束日期',
    max_users INT DEFAULT 1 COMMENT '最大用户数',
    current_users INT DEFAULT 0 COMMENT '当前用户数',
    hospital_name VARCHAR(100) COMMENT '医院/机构名称',
    contact_person VARCHAR(50) COMMENT '联系人',
    contact_phone VARCHAR(20) COMMENT '联系电话',
    remarks TEXT COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_license_key (license_key),
    INDEX idx_status (status),
    INDEX idx_end_date (end_date)
) COMMENT='系统授权表';

-- 功能模块表
CREATE TABLE sys_feature (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    feature_code VARCHAR(50) NOT NULL UNIQUE COMMENT '功能编码',
    feature_name VARCHAR(50) NOT NULL COMMENT '功能名称',
    feature_group VARCHAR(50) COMMENT '功能分组',
    description VARCHAR(255) COMMENT '功能描述',
    icon VARCHAR(50) COMMENT '图标',
    sort_order INT DEFAULT 0 COMMENT '排序',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_feature_code (feature_code),
    INDEX idx_feature_group (feature_group)
) COMMENT='功能模块表';

-- 授权功能关联表（哪些授权包含哪些功能）
CREATE TABLE sys_license_feature (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    license_type VARCHAR(20) NOT NULL COMMENT '授权类型',
    feature_id BIGINT NOT NULL COMMENT '功能ID',
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_license_feature (license_type, feature_id),
    FOREIGN KEY (feature_id) REFERENCES sys_feature(id) ON DELETE CASCADE,
    INDEX idx_license_type (license_type)
) COMMENT='授权功能关联表';

-- 角色功能权限表（角色可访问的功能）
CREATE TABLE sys_role_feature (
    role_id BIGINT NOT NULL,
    feature_id BIGINT NOT NULL,
    is_enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, feature_id),
    FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE,
    FOREIGN KEY (feature_id) REFERENCES sys_feature(id) ON DELETE CASCADE
) COMMENT='角色功能权限表';

-- 用户试用记录表
CREATE TABLE sys_user_trial (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    trial_start_date DATE NOT NULL COMMENT '试用开始日期',
    trial_end_date DATE NOT NULL COMMENT '试用结束日期',
    trial_status VARCHAR(20) DEFAULT 'ACTIVE' COMMENT '试用状态: ACTIVE-试用中, EXPIRED-已过期, CONVERTED-已转正',
    converted_date DATE COMMENT '转正日期',
    remarks TEXT COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES sys_user(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_trial_status (trial_status),
    INDEX idx_trial_end_date (trial_end_date)
) COMMENT='用户试用记录表';

-- 系统操作日志表
CREATE TABLE sys_operation_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT COMMENT '用户ID',
    username VARCHAR(50) COMMENT '用户名',
    operation_type VARCHAR(50) NOT NULL COMMENT '操作类型',
    operation_desc VARCHAR(255) COMMENT '操作描述',
    request_method VARCHAR(10) COMMENT '请求方法',
    request_url VARCHAR(255) COMMENT '请求URL',
    request_params TEXT COMMENT '请求参数',
    response_data TEXT COMMENT '响应数据',
    ip_address VARCHAR(50) COMMENT 'IP地址',
    user_agent VARCHAR(500) COMMENT '浏览器信息',
    execution_time INT COMMENT '执行时间(毫秒)',
    status VARCHAR(20) COMMENT '状态: SUCCESS-成功, FAIL-失败',
    error_msg TEXT COMMENT '错误信息',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_operation_type (operation_type),
    INDEX idx_create_time (create_time)
) COMMENT='系统操作日志表';

-- ==================== 设备管理模块 ====================

-- 设备表
CREATE TABLE equipment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    equipment_code VARCHAR(50) NOT NULL UNIQUE COMMENT '设备编号',
    name VARCHAR(100) NOT NULL COMMENT '设备名称',
    model VARCHAR(100) COMMENT '型号',
    manufacturer VARCHAR(100) COMMENT '生产厂家',
    serial_number VARCHAR(100) COMMENT '序列号',
    purchase_date DATE COMMENT '购置日期',
    warranty_expiry_date DATE COMMENT '保修到期日',
    price DECIMAL(15,2) COMMENT '价格',
    location VARCHAR(50) COMMENT '存放位置',
    status VARCHAR(20) DEFAULT 'IN_USE' COMMENT '状态：IN_USE-在用, IDLE-闲置, UNDER_MAINTENANCE-维修中, OUT_OF_SERVICE-停用, DISCARDED-报废',
    description TEXT COMMENT '设备描述',
    next_calibration_date DATE COMMENT '下次校准日期',
    next_maintenance_date DATE COMMENT '下次维护日期',
    responsible_person VARCHAR(50) COMMENT '负责人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    INDEX idx_equipment_code (equipment_code),
    INDEX idx_status (status),
    INDEX idx_next_calibration (next_calibration_date),
    INDEX idx_next_maintenance (next_maintenance_date)
) COMMENT='设备表';

-- 设备校准记录表
CREATE TABLE equipment_calibration (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    equipment_id BIGINT NOT NULL COMMENT '设备ID',
    calibration_type VARCHAR(50) NOT NULL COMMENT '校准类型：CALIBRATION-校准, VERIFICATION-验证',
    calibration_date DATE NOT NULL COMMENT '校准日期',
    next_calibration_date DATE NOT NULL COMMENT '下次校准日期',
    result VARCHAR(20) COMMENT '结果：PASS-合格, FAIL-不合格',
    certificate_no VARCHAR(100) COMMENT '证书编号',
    calibration_org VARCHAR(100) COMMENT '校准机构',
    remarks TEXT COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE,
    INDEX idx_equipment_id (equipment_id)
) COMMENT='设备校准记录表';

-- 设备维护记录表
CREATE TABLE equipment_maintenance (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    equipment_id BIGINT NOT NULL COMMENT '设备ID',
    maintenance_type VARCHAR(50) NOT NULL COMMENT '维护类型：PREVENTIVE-预防性, CORRECTIVE-纠正性, ROUTINE-日常',
    maintenance_date DATE NOT NULL COMMENT '维护日期',
    next_maintenance_date DATE COMMENT '下次维护日期',
    result VARCHAR(20) COMMENT '结果：NORMAL-正常, ABNORMAL-异常',
    content TEXT COMMENT '维护内容',
    maintainer VARCHAR(100) COMMENT '维护人员',
    cost DECIMAL(15,2) COMMENT '维护费用',
    remarks TEXT COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE,
    INDEX idx_equipment_id (equipment_id)
) COMMENT='设备维护记录表';

-- ==================== 人员管理模块 ====================

-- 人员表
CREATE TABLE personnel (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    employee_no VARCHAR(50) NOT NULL UNIQUE COMMENT '员工编号',
    name VARCHAR(50) NOT NULL COMMENT '姓名',
    gender VARCHAR(20) COMMENT '性别',
    birth_date DATE COMMENT '出生日期',
    id_card VARCHAR(20) COMMENT '身份证号',
    email VARCHAR(100) COMMENT '邮箱',
    phone VARCHAR(20) COMMENT '电话',
    department VARCHAR(100) COMMENT '科室',
    position VARCHAR(50) COMMENT '岗位',
    job_title VARCHAR(50) COMMENT '职称',
    entry_date DATE COMMENT '入职日期',
    status VARCHAR(20) DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE-在职, INACTIVE-离职, SUSPENDED-暂停',
    education TEXT COMMENT '教育背景',
    work_experience TEXT COMMENT '工作经历',
    avatar VARCHAR(255) COMMENT '照片',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    INDEX idx_employee_no (employee_no),
    INDEX idx_department (department),
    INDEX idx_status (status)
) COMMENT='人员表';

-- 人员资质表
CREATE TABLE personnel_qualification (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    personnel_id BIGINT NOT NULL COMMENT '人员ID',
    qualification_name VARCHAR(100) NOT NULL COMMENT '资质名称',
    qualification_type VARCHAR(50) COMMENT '资质类型',
    certificate_no VARCHAR(100) COMMENT '证书编号',
    issuing_authority VARCHAR(100) COMMENT '发证机构',
    issue_date DATE COMMENT '发证日期',
    expiry_date DATE COMMENT '有效期至',
    certificate_file VARCHAR(255) COMMENT '证书文件路径',
    remarks TEXT COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id) ON DELETE CASCADE,
    INDEX idx_personnel_id (personnel_id),
    INDEX idx_expiry_date (expiry_date)
) COMMENT='人员资质表';

-- 插入默认数据

-- 默认角色
INSERT INTO sys_role (role_code, role_name, description, sort_order) VALUES
('ADMIN', '系统管理员', '系统超级管理员，拥有所有权限', 1),
('DIRECTOR', '科主任', '病理科主任', 2),
('DOCTOR', '医师', '病理医师', 3),
('TECHNICIAN', '技师', '病理技师', 4);

-- 默认用户（密码：admin123，BCrypt加密）
INSERT INTO sys_user (username, password, real_name, email, status, department, position) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EO', '系统管理员', 'admin@forpath.com', 'ACTIVE', '信息科', '系统管理员');

-- 关联用户角色
INSERT INTO sys_user_role (user_id, role_id) VALUES (1, 1);

-- ==================== 标本管理模块 ====================

-- 标本表
CREATE TABLE specimens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    specimen_no VARCHAR(50) NOT NULL UNIQUE COMMENT '标本编号',
    patient_name VARCHAR(100) NOT NULL COMMENT '患者姓名',
    patient_id VARCHAR(50) COMMENT '病历号',
    gender VARCHAR(10) COMMENT '性别',
    age INT COMMENT '年龄',
    specimen_name VARCHAR(200) NOT NULL COMMENT '标本名称',
    type VARCHAR(50) NOT NULL COMMENT '标本类型：组织/细胞/快速冰冻/外院会诊',
    department VARCHAR(100) NOT NULL COMMENT '送检科室',
    doctor VARCHAR(100) COMMENT '送检医生',
    site VARCHAR(200) COMMENT '取材部位',
    collector VARCHAR(100) COMMENT '取材医生',
    description VARCHAR(1000) COMMENT '标本描述',
    clinical_diagnosis VARCHAR(500) COMMENT '临床诊断',
    receive_time DATETIME COMMENT '接收时间',
    is_fixed TINYINT(1) DEFAULT 0 COMMENT '是否已固定',
    fixation_time DATETIME COMMENT '固定时间',
    fixative_type VARCHAR(50) COMMENT '固定液类型',
    status VARCHAR(50) NOT NULL DEFAULT '待接收' COMMENT '当前状态',
    urgency VARCHAR(20) DEFAULT '普通' COMMENT '紧急程度：普通/加急/特急',
    is_qualified TINYINT(1) DEFAULT 1 COMMENT '是否合格',
    unqualified_reason VARCHAR(500) COMMENT '不合格原因',
    slide_count INT COMMENT '切片数量',
    block_no VARCHAR(50) COMMENT '蜡块编号',
    pathology_no VARCHAR(50) COMMENT '病理号',
    collection_date DATETIME COMMENT '取材日期',
    remarks VARCHAR(1000) COMMENT '备注',
    receiver VARCHAR(100) COMMENT '接收人',
    completion_time DATETIME COMMENT '完成时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    INDEX idx_specimen_no (specimen_no),
    INDEX idx_patient_name (patient_name),
    INDEX idx_department (department),
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_receive_time (receive_time)
) COMMENT='标本表';

-- ==================== 质控指标模块 ====================

-- 质控指标表
CREATE TABLE quality_metrics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    metric_code VARCHAR(20) NOT NULL UNIQUE COMMENT '指标编号：PATH-01~PATH-13',
    metric_name VARCHAR(200) NOT NULL COMMENT '指标名称',
    category VARCHAR(50) NOT NULL COMMENT '指标分类',
    category_color VARCHAR(20) COMMENT '分类颜色标识',
    definition VARCHAR(1000) COMMENT '指标定义',
    formula VARCHAR(500) COMMENT '计算公式',
    target_value VARCHAR(50) COMMENT '目标值',
    current_value DECIMAL(10,2) COMMENT '当前值',
    unit VARCHAR(20) COMMENT '当前值单位',
    period_type VARCHAR(20) DEFAULT '月' COMMENT '统计周期类型：月/季/年',
    period_value VARCHAR(20) COMMENT '统计周期值',
    status VARCHAR(20) COMMENT '状态：达标/未达标/需关注',
    status_type VARCHAR(20) COMMENT '状态类型：success/danger/warning',
    trend VARCHAR(20) COMMENT '趋势：上升/下降/持平',
    trend_value DECIMAL(5,2) COMMENT '趋势值（变化百分比）',
    numerator BIGINT COMMENT '分子值',
    denominator BIGINT COMMENT '分母值',
    remarks VARCHAR(500) COMMENT '备注说明',
    data_source VARCHAR(200) COMMENT '数据来源',
    is_enabled TINYINT(1) DEFAULT 1 COMMENT '是否启用',
    sort_order INT COMMENT '排序序号',
    icon VARCHAR(50) COMMENT '图标名称',
    icon_class VARCHAR(50) COMMENT '图标颜色样式',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    create_by VARCHAR(50),
    update_by VARCHAR(50),
    version INT DEFAULT 0,
    INDEX idx_metric_code (metric_code),
    INDEX idx_category (category),
    INDEX idx_status (status)
) COMMENT='质控指标表';
