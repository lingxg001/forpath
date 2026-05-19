package com.forpath.constants;

/**
 * 功能模块编码常量
 * 集中管理所有功能编码，避免硬编码字符串分散在业务逻辑中
 */
public final class FeatureConstants {

    private FeatureConstants() {
        // 工具类，禁止实例化
    }

    /* ========== 基础功能 ========== */
    public static final String DASHBOARD = "DASHBOARD";
    public static final String PERSONNEL_MANAGEMENT = "PERSONNEL_MANAGEMENT";
    public static final String EQUIPMENT_MANAGEMENT = "EQUIPMENT_MANAGEMENT";
    public static final String SPECIMEN_MANAGEMENT = "SPECIMEN_MANAGEMENT";

    /* ========== 质量管理功能 ========== */
    public static final String QUALITY_CONTROL = "QUALITY_CONTROL";
    public static final String NONCONFORMITY = "NONCONFORMITY";
    public static final String CORRECTIVE_ACTION = "CORRECTIVE_ACTION";
    public static final String INTERNAL_AUDIT = "INTERNAL_AUDIT";

    /* ========== 文档管理功能 ========== */
    public static final String DOCUMENT_MANAGEMENT = "DOCUMENT_MANAGEMENT";
    public static final String DOCUMENT_HIERARCHY = "DOCUMENT_HIERARCHY";
    public static final String RECORD_CONTROL = "RECORD_CONTROL";

    /* ========== ISO15189 功能 ========== */
    public static final String ISO15189_WIZARD = "ISO15189_WIZARD";
    public static final String LEGAL_ENTITY = "LEGAL_ENTITY";
    public static final String LAB_DIRECTOR = "LAB_DIRECTOR";
    public static final String QUALITY_RESPONSIBILITY = "QUALITY_RESPONSIBILITY";
    public static final String COMMUNICATION = "COMMUNICATION";

    /* ========== 高级功能（专业版及以上） ========== */
    public static final String ADVANCED_ANALYTICS = "ADVANCED_ANALYTICS";
    public static final String REPORT_ADVANCED = "REPORT_ADVANCED";
    public static final String INTEGRATION_API = "INTEGRATION_API";

    /* ========== 授权限制相关功能编码 ========== */
    public static final String API_ACCESS = "API_ACCESS";
    public static final String MULTI_ORG = "MULTI_ORG";
    public static final String ANALYSIS = "ANALYSIS";
    public static final String AI_ASSIST = "AI_ASSIST";
}
