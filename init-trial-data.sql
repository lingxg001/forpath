-- Forpath 病理质控系统 - 试用初始化数据
-- 执行此脚本初始化试用数据

USE forpath;

-- ==================== 初始化功能模块 ====================

INSERT INTO sys_feature (feature_code, feature_name, feature_group, description, icon, sort_order, is_enabled) VALUES
-- 基础功能
('DASHBOARD', '工作台', 'basic', '首页仪表盘', 'House', 1, true),
('PERSONNEL_MANAGEMENT', '人员管理', 'basic', '人员档案管理', 'User', 2, true),
('EQUIPMENT_MANAGEMENT', '设备管理', 'basic', '设备台账管理', 'Box', 3, true),
('SPECIMEN_MANAGEMENT', '标本管理', 'basic', '标本流程管理', 'Folder', 4, true),

-- 质量管理功能
('QUALITY_CONTROL', '质控管理', 'quality', '质量控制管理', 'Trend', 10, true),
('NONCONFORMITY', '不符合项', 'quality', '不符合项管理', 'Warning', 11, true),
('CORRECTIVE_ACTION', '纠正措施', 'quality', '纠正措施管理', 'CircleCheck', 12, true),
('INTERNAL_AUDIT', '内部审核', 'quality', '内部审核管理', 'Search', 13, true),

-- 文档管理功能
('DOCUMENT_MANAGEMENT', '文档管理', 'document', '体系文件管理', 'Document', 20, true),
('DOCUMENT_HIERARCHY', '文件层级', 'document', '文件体系构建', 'FolderOpened', 21, true),
('RECORD_CONTROL', '记录控制', 'document', '记录管理', 'Files', 22, true),

-- ISO15189 功能
('ISO15189_WIZARD', 'ISO15189向导', 'iso', 'ISO15189实施向导', 'Guide', 30, true),
('LEGAL_ENTITY', '法律实体', 'iso', '法律实体管理', 'OfficeBuilding', 31, true),
('LAB_DIRECTOR', '实验室主任', 'iso', '实验室主任管理', 'UserFilled', 32, true),
('QUALITY_RESPONSIBILITY', '质量职责', 'iso', '质量职责管理', 'DocumentChecked', 33, true),
('COMMUNICATION', '沟通机制', 'iso', '沟通机制管理', 'ChatDotRound', 34, true),

-- 高级功能（仅专业版/企业版）
('ADVANCED_ANALYTICS', '高级分析', 'advanced', '数据高级分析', 'DataAnalysis', 50, true),
('REPORT_ADVANCED', '高级报表', 'advanced', '自定义报表', 'Document', 51, true),
('INTEGRATION_API', 'API集成', 'advanced', '第三方系统集成', 'Connection', 52, true)
ON DUPLICATE KEY UPDATE feature_name = VALUES(feature_name);

-- ==================== 初始化授权功能关联 ====================

-- 试用版功能（基础功能）
INSERT INTO sys_license_feature (license_type, feature_id, is_enabled)
SELECT 'TRIAL', id, true FROM sys_feature 
WHERE feature_code IN (
    'DASHBOARD', 'PERSONNEL_MANAGEMENT', 'EQUIPMENT_MANAGEMENT', 'SPECIMEN_MANAGEMENT',
    'QUALITY_CONTROL', 'NONCONFORMITY', 'CORRECTIVE_ACTION', 'INTERNAL_AUDIT',
    'DOCUMENT_MANAGEMENT', 'DOCUMENT_HIERARCHY', 'RECORD_CONTROL',
    'ISO15189_WIZARD', 'LEGAL_ENTITY', 'LAB_DIRECTOR', 'QUALITY_RESPONSIBILITY', 'COMMUNICATION'
)
ON DUPLICATE KEY UPDATE is_enabled = true;

-- 标准版功能（基础功能）
INSERT INTO sys_license_feature (license_type, feature_id, is_enabled)
SELECT 'STANDARD', id, true FROM sys_feature 
WHERE feature_code IN (
    'DASHBOARD', 'PERSONNEL_MANAGEMENT', 'EQUIPMENT_MANAGEMENT', 'SPECIMEN_MANAGEMENT',
    'QUALITY_CONTROL', 'NONCONFORMITY', 'CORRECTIVE_ACTION', 'INTERNAL_AUDIT',
    'DOCUMENT_MANAGEMENT', 'DOCUMENT_HIERARCHY', 'RECORD_CONTROL',
    'ISO15189_WIZARD', 'LEGAL_ENTITY', 'LAB_DIRECTOR', 'QUALITY_RESPONSIBILITY', 'COMMUNICATION'
)
ON DUPLICATE KEY UPDATE is_enabled = true;

-- 专业版功能（所有功能）
INSERT INTO sys_license_feature (license_type, feature_id, is_enabled)
SELECT 'PROFESSIONAL', id, true FROM sys_feature
ON DUPLICATE KEY UPDATE is_enabled = true;

-- 企业版功能（所有功能）
INSERT INTO sys_license_feature (license_type, feature_id, is_enabled)
SELECT 'ENTERPRISE', id, true FROM sys_feature
ON DUPLICATE KEY UPDATE is_enabled = true;

-- ==================== 初始化管理员角色功能权限 ====================

-- 给管理员角色分配所有功能权限
INSERT INTO sys_role_feature (role_id, feature_id, is_enabled)
SELECT 
    (SELECT id FROM sys_role WHERE role_code = 'ADMIN'),
    id,
    true
FROM sys_feature
ON DUPLICATE KEY UPDATE is_enabled = true;

SELECT '试用数据初始化完成！' AS result;
