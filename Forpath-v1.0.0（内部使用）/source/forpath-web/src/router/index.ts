import { createRouter, createWebHashHistory } from 'vue-router';
import { useUserStore } from '@/stores/user';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/login/index.vue'),
      meta: { public: true }
    },
    {
      path: '/trial',
      name: 'Trial',
      component: () => import('@/views/trial/index.vue'),
      meta: { public: true }
    },
    {
      path: '/',
      name: 'Layout',
      component: () => import('@/layouts/MainLayout.vue'),
      redirect: '/index',
      children: [
        {
          path: 'index',
          name: 'Dashboard',
          component: () => import('@/views/index/index.vue'),
          meta: { title: '工作台', icon: 'House' }
        },
        {
          path: 'personnel/competence-verification',
          name: 'CompetenceVerification',
          component: () => import('@/views/personnel/competence-verification.vue'),
          meta: { title: '人员能力验证', icon: 'UserFilled' }
        },
        {
          path: 'personnel-management',
          name: 'PersonnelManagement',
          component: () => import('@/views/personnel-management/index.vue'),
          meta: { title: '人员档案管理', icon: 'User' }
        },
        {
          path: 'specimen',
          name: 'Specimen',
          component: () => import('@/views/specimen/index.vue'),
          meta: { title: '检验过程', icon: 'FolderOpened' }
        },
        {
          path: 'department-management',
          name: 'DepartmentManagement',
          component: () => import('@/views/department-management/index.vue'),
          meta: { title: '组织架构管理', icon: 'OfficeBuilding' }
        },
        {
          path: 'document',
          name: 'Document',
          component: () => import('@/views/document/index.vue'),
          meta: { title: '体系文件', icon: 'Document' }
        },
        {
          path: 'document-hierarchy',
          name: 'DocumentHierarchy2',
          component: () => import('@/views/document-hierarchy/index.vue'),
          meta: { title: '文件体系构建器', icon: 'FolderOpened' }
        },
        {
          path: 'document-management',
          name: 'DocumentManagement',
          component: () => import('@/views/document-management/index.vue'),
          meta: { title: '体系文件控制', icon: 'DocumentCopy' }
        },
        {
          path: 'record',
          name: 'Record',
          component: () => import('@/views/record/index.vue'),
          meta: { title: '记录控制', icon: 'Files' }
        },
        {
          path: 'nonconformity',
          name: 'Nonconformity',
          component: () => import('@/views/nonconformity/index.vue'),
          meta: { title: '不符合项', icon: 'Warning' }
        },
        {
          path: 'corrective',
          name: 'Corrective',
          component: () => import('@/views/corrective/index.vue'),
          meta: { title: '纠正措施', icon: 'CircleCheck' }
        },
        {
          path: 'audit',
          name: 'Audit',
          component: () => import('@/views/audit/index.vue'),
          meta: { title: '内部审核', icon: 'Search' }
        },
        {
          path: 'dashboard-pathology',
          name: 'QCDashboard',
          component: () => import('@/views/dashboard-pathology/index.vue'),
          meta: { title: '质控驾驶舱', icon: 'DataAnalysis' }
        },
        // Phase 3: 支持模块
        {
          path: 'qc-management',
          name: 'IQC',
          component: () => import('@/views/qc-management/index.vue'),
          meta: { title: '室内质控', icon: 'TrendCharts' }
        },
        {
          path: 'eqa',
          name: 'EQA',
          component: () => import('@/views/eqa/index.vue'),
          meta: { title: '室间质评', icon: 'Medal' }
        },
        {
          path: 'critical-value',
          name: 'CriticalValue',
          component: () => import('@/views/critical-value/index.vue'),
          meta: { title: '危急值管理', icon: 'BellFilled' }
        },
        {
          path: 'sample-disposal',
          name: 'SampleDisposal',
          component: () => import('@/views/sample-disposal/index.vue'),
          meta: { title: '样本处置', icon: 'Delete' }
        },
        {
          path: 'method-validation',
          name: 'MethodValidation',
          component: () => import('@/views/method-validation/index.vue'),
          meta: { title: '方法验证', icon: 'Checked' }
        },
        {
          path: 'external-service-management',
          name: 'ExternalServiceManagement',
          component: () => import('@/views/external-service-management/index.vue'),
          meta: { title: '外部服务管理', icon: 'Service' }
        },
        {
          path: 'reference-material-management',
          name: 'ReferenceMaterialManagement',
          component: () => import('@/views/reference-material-management/index.vue'),
          meta: { title: '计量溯源管理', icon: 'Scale' }
        },
        {
          path: 'reagent-management',
          name: 'ReagentManagement',
          component: () => import('@/views/reagent-management/index.vue'),
          meta: { title: '试剂耗材管理', icon: 'Box' }
        },
        {
          path: 'information-system-management',
          name: 'InformationSystemManagement',
          component: () => import('@/views/information-system-management/index.vue'),
          meta: { title: '信息系统管理', icon: 'Monitor' }
        },
        {
          path: 'training',
          name: 'Training',
          component: () => import('@/views/training/index.vue'),
          meta: { title: '培训管理', icon: 'Reading' }
        },
        {
          path: 'competence',
          name: 'Competence',
          component: () => import('@/views/competence/index.vue'),
          meta: { title: '能力验证', icon: 'UserFilled' }
        },
        {
          path: 'lab-director-management',
          name: 'LabDirectorManagement',
          component: () => import('@/views/lab-director-management/index.vue'),
          meta: { title: '实验室主任', icon: 'UserFilled' }
        },
        {
          path: 'legal-entity-management',
          name: 'LegalEntityManagement',
          component: () => import('@/views/legal-entity-management/index.vue'),
          meta: { title: '法律实体管理', icon: 'OfficeBuilding' }
        },
        {
          path: 'resource-management',
          name: 'ResourceManagement',
          component: () => import('@/views/resource-management/index.vue'),
          meta: { title: '资源管理概览', icon: 'Box' }
        },
        {
          path: 'facility-management',
          name: 'FacilityManagement',
          component: () => import('@/views/facility-management/index.vue'),
          meta: { title: '设施环境管理', icon: 'HomeFilled' }
        },
        {
          path: 'equipment-management',
          name: 'EquipmentManagement',
          component: () => import('@/views/equipment-management/index.vue'),
          meta: { title: '设备管理', icon: 'Setting' }
        },
        {
          path: 'color-vision-management',
          name: 'ColorVisionManagement',
          component: () => import('@/views/color-vision-management/index.vue'),
          meta: { title: '色觉筛查管理', icon: 'View' }
        },
        {
          path: 'quality-responsibility-management',
          name: 'QualityResponsibilityManagement',
          component: () => import('@/views/quality-responsibility-management/index.vue'),
          meta: { title: '质量职责管理', icon: 'UserFilled' }
        },
        {
          path: 'communication-management',
          name: 'CommunicationManagement',
          component: () => import('@/views/communication-management/index.vue'),
          meta: { title: '沟通机制管理', icon: 'ChatDotRound' }
        },
        {
          path: 'information-system',
          name: 'InformationSystem',
          component: () => import('@/views/information-system/index.vue'),
          meta: { title: '信息系统', icon: 'Monitor' }
        },
        {
          path: 'data-backup',
          name: 'DataBackup',
          component: () => import('@/views/data-backup/index.vue'),
          meta: { title: '数据备份', icon: 'Upload' }
        },
        {
          path: 'system-config',
          name: 'SystemConfig',
          component: () => import('@/views/system-config/index.vue'),
          meta: { title: '系统配置', icon: 'Tools' }
        },
        {
          path: 'license-management',
          name: 'LicenseManagement',
          component: () => import('@/views/system/license-management/index.vue'),
          meta: { title: '授权管理', icon: 'Key' }
        },
        {
          path: 'demo/license',
          name: 'LicenseDemo',
          component: () => import('@/views/demo/LicenseDemo.vue'),
          meta: { title: '授权演示', icon: 'Key' }
        },
        {
          path: 'ai-assist',
          name: 'AIAssist',
          component: () => import('@/views/ai-assist/index.vue'),
          meta: { title: 'AI辅助', icon: 'MagicStick', feature: 'AI_ASSIST' }
        },
        // Phase 4: 体系文档模块
        // Note: document/hierarchy route is already defined above as DocumentHierarchy2
        {
          path: 'document/editor',
          name: 'DocumentEditor',
          component: () => import('@/views/document/editor.vue'),
          meta: { title: '文档编辑器', icon: 'Edit' }
        },
        {
          path: 'document/view',
          name: 'DocumentView',
          component: () => import('@/views/document/view.vue'),
          meta: { title: '文档查看', icon: 'View' }
        },
        {
          path: 'document/system',
          name: 'DocumentSystem',
          component: () => import('@/views/document/system.vue'),
          meta: { title: '体系文档', icon: 'Document' }
        },
        {
          path: 'document/sop',
          name: 'DocumentSOP',
          component: () => import('@/views/document/sop.vue'),
          meta: { title: 'SOP管理', icon: 'Notebook' }
        },
        {
          path: 'document/approach',
          name: 'DocumentApproach',
          component: () => import('@/views/document/approach.vue'),
          meta: { title: '管理方法', icon: 'Management' }
        },
        {
          path: 'document/reference-material',
          name: 'DocumentReferenceMaterial',
          component: () => import('@/views/document/reference-material.vue'),
          meta: { title: '参考物质', icon: 'Collection' }
        },
        // Phase 5: ISO15189模块
        {
          path: 'iso15189-wizard',
          name: 'ISO15189Wizard',
          component: () => import('@/views/iso15189-wizard/index.vue'),
          meta: { title: '体系建立向导', icon: 'Promotion' }
        },
        {
          path: 'iso15189/assessment',
          name: 'ISO15189Assessment',
          component: () => import('@/views/iso15189/assessment.vue'),
          meta: { title: '差距评估', icon: 'List' }
        },
        {
          path: 'iso15189/equipment-collection',
          name: 'ISO15189EquipmentCollection',
          component: () => import('@/views/iso15189/equipment-collection.vue'),
          meta: { title: '设备收集', icon: 'Tools' }
        },
        {
          path: 'iso15189/facility-collection',
          name: 'ISO15189FacilityCollection',
          component: () => import('@/views/iso15189/facility-collection.vue'),
          meta: { title: '设施收集', icon: 'HomeFilled' }
        },
        {
          path: 'assessment-resource-collection',
          name: 'AssessmentResourceCollection',
          component: () => import('@/views/iso15189/resource-collection.vue'),
          meta: { title: '资源收集', icon: 'Box' }
        },
        // Phase 6: 管理评审模块
        {
          path: 'management-review',
          name: 'ManagementReview',
          component: () => import('@/views/management-review/index.vue'),
          meta: { title: '管理评审', icon: 'Management' }
        },
        {
          path: 'improvement',
          name: 'Improvement',
          component: () => import('@/views/improvement/index.vue'),
          meta: { title: '持续改进', icon: 'TrendCharts' }
        },
        {
          path: 'risk',
          name: 'Risk',
          component: () => import('@/views/risk/index.vue'),
          meta: { title: '风险管理', icon: 'Warning' }
        },
        {
          path: 'communication',
          name: 'Communication',
          component: () => import('@/views/communication/index.vue'),
          meta: { title: '沟通管理', icon: 'ChatDotRound' }
        },
        {
          path: 'complaint',
          name: 'Complaint',
          component: () => import('@/views/complaint/index.vue'),
          meta: { title: '投诉处理', icon: 'Phone' }
        },
        {
          path: 'confidentiality-management',
          name: 'ConfidentialityManagement',
          component: () => import('@/views/confidentiality-management/index.vue'),
          meta: { title: '保密协议管理', icon: 'Lock' }
        },
        {
          path: 'statistics',
          name: 'Statistics',
          component: () => import('@/views/statistics/index.vue'),
          meta: { title: '统计报表', icon: 'PieChart' }
        },
        // Phase 7: 系统管理
        {
          path: 'user',
          name: 'User',
          component: () => import('@/views/user/index.vue'),
          meta: { title: '用户管理', icon: 'User' }
        },
        {
          path: 'role',
          name: 'Role',
          component: () => import('@/views/role/index.vue'),
          meta: { title: '角色权限', icon: 'Key' }
        },
        {
          path: 'permission',
          name: 'Permission',
          component: () => import('@/views/permission/index.vue'),
          meta: { title: '权限管理', icon: 'Lock' }
        },
        // 补充缺失的页面路由
        {
          path: 'quick-start-guide',
          name: 'QuickStartGuide',
          component: () => import('@/views/quick-start-guide/index.vue'),
          meta: { title: '快速入门指南', icon: 'Reading' }
        },
        {
          path: 'resource',
          name: 'Resource',
          component: () => import('@/views/resource/index.vue'),
          meta: { title: '资源管理概览', icon: 'Box' }
        },
        {
          path: 'inspection',
          name: 'Inspection',
          component: () => import('@/views/inspection/index.vue'),
          meta: { title: '检验过程概览', icon: 'FirstAidKit' }
        },
        {
          path: 'inspection/customer-requirement',
          name: 'CustomerRequirement',
          component: () => import('@/views/inspection/customer-requirement.vue'),
          meta: { title: '7.1 合同评审', icon: 'Document' }
        },
        {
          path: 'inspection/processing-tracking',
          name: 'ProcessingTracking',
          component: () => import('@/views/inspection/processing.vue'),
          meta: { title: '7.3 检验过程', icon: 'Microscope' }
        },
        {
          path: 'inspection/pathology-report',
          name: 'PathologyReport',
          component: () => import('@/views/inspection/pathology-report.vue'),
          meta: { title: '7.4 检验后过程', icon: 'Files' }
        },
        {
          path: 'inspection/report-management',
          name: 'ReportManagement',
          component: () => import('@/views/inspection/report-management.vue'),
          meta: { title: '7.5 结果报告', icon: 'DocumentChecked' }
        },
        {
          path: 'inspection/nonconforming-results',
          name: 'NonconformingResults',
          component: () => import('@/views/inspection/nonconforming-results.vue'),
          meta: { title: '7.8 不符合结果', icon: 'WarningFilled' }
        },
        {
          path: 'system-log',
          name: 'SystemLog',
          component: () => import('@/views/system-log/index.vue'),
          meta: { title: '操作日志', icon: 'List' }
        },
        // ========== 新增页面路由 ==========
        // 检验过程 (第7章)
        {
          path: 'inspection-management',
          name: 'InspectionManagement',
          component: () => import('@/views/inspection-management/index.vue'),
          meta: { title: '检验过程概览', icon: 'FirstAidKit' }
        },
        {
          path: 'customer-requirement-management',
          name: 'CustomerRequirementManagement',
          component: () => import('@/views/customer-requirement-management/index.vue'),
          meta: { title: '7.1 合同评审', icon: 'Document' }
        },
        {
          path: 'specimen-management',
          name: 'SpecimenManagement',
          component: () => import('@/views/specimen-management/index.vue'),
          meta: { title: '7.2 检验前过程', icon: 'Collection' }
        },
        {
          path: 'processing-tracking',
          name: 'ProcessingTracking',
          component: () => import('@/views/processing-tracking/index.vue'),
          meta: { title: '7.3 检验过程', icon: 'Microscope' }
        },
        {
          path: 'pathology-report',
          name: 'PathologyReport',
          component: () => import('@/views/pathology-report/index.vue'),
          meta: { title: '7.4 检验后过程', icon: 'Files' }
        },
        {
          path: 'critical-value-management',
          name: 'CriticalValueManagement',
          component: () => import('@/views/critical-value-management/index.vue'),
          meta: { title: '危急值管理', icon: 'BellFilled' }
        },
        {
          path: 'report-management',
          name: 'ReportManagement',
          component: () => import('@/views/report-management/index.vue'),
          meta: { title: '7.5 结果报告', icon: 'DocumentChecked' }
        },
        {
          path: 'nonconforming-results',
          name: 'NonconformingResults',
          component: () => import('@/views/nonconforming-results/index.vue'),
          meta: { title: '7.8 不符合结果', icon: 'WarningFilled' }
        },
        // 质量管理
        {
          path: 'statistics-report',
          name: 'StatisticsReport',
          component: () => import('@/views/statistics-report/index.vue'),
          meta: { title: '统计报表', icon: 'PieChart' }
        },
        {
          path: 'training-management',
          name: 'TrainingManagement',
          component: () => import('@/views/training-management/index.vue'),
          meta: { title: '培训管理', icon: 'Reading' }
        },
        {
          path: 'personnel-competence-verification',
          name: 'PersonnelCompetenceVerification',
          component: () => import('@/views/personnel-competence-verification/index.vue'),
          meta: { title: '人员能力验证', icon: 'UserFilled' }
        },
        // 管理体系 (第8章)
        {
          path: 'management-approach',
          name: 'ManagementApproach',
          component: () => import('@/views/management-approach/index.vue'),
          meta: { title: '8.1 管理要求方式', icon: 'Management' }
        },
        {
          path: 'management-system-documents',
          name: 'ManagementSystemDocuments',
          component: () => import('@/views/management-system-documents/index.vue'),
          meta: { title: '8.2 管理体系文件', icon: 'DocumentCopy' }
        },
        {
          path: 'record-control',
          name: 'RecordControl',
          component: () => import('@/views/record-control/index.vue'),
          meta: { title: '8.4 记录控制', icon: 'Document' }
        },
        {
          path: 'risk-management',
          name: 'RiskManagement',
          component: () => import('@/views/risk-management/index.vue'),
          meta: { title: '8.5 风险和机遇', icon: 'Warning' }
        },
        {
          path: 'continuous-improvement-management',
          name: 'ContinuousImprovementManagement',
          component: () => import('@/views/continuous-improvement-management/index.vue'),
          meta: { title: '8.6 改进', icon: 'TrendCharts' }
        },
        {
          path: 'corrective-action',
          name: 'CorrectiveAction',
          component: () => import('@/views/corrective-action/index.vue'),
          meta: { title: '8.7 纠正措施', icon: 'CircleCheck' }
        },
        {
          path: 'internal-audit-management',
          name: 'InternalAuditManagement',
          component: () => import('@/views/internal-audit-management/index.vue'),
          meta: { title: '8.8 内部审核', icon: 'Search' }
        },
        {
          path: 'management-review-management',
          name: 'ManagementReviewManagement',
          component: () => import('@/views/management-review-management/index.vue'),
          meta: { title: '8.9 管理评审', icon: 'Management' }
        },
        {
          path: 'nonconformity-management',
          name: 'NonconformityManagement',
          component: () => import('@/views/nonconformity-management/index.vue'),
          meta: { title: '不符合工作管理', icon: 'Warning' }
        },
        {
          path: 'complaint-management',
          name: 'ComplaintManagement',
          component: () => import('@/views/complaint-management/index.vue'),
          meta: { title: '投诉处理', icon: 'Phone' }
        },
        // 系统设置
        {
          path: 'user-management',
          name: 'UserManagement',
          component: () => import('@/views/user-management/index.vue'),
          meta: { title: '用户管理', icon: 'User' }
        },
        {
          path: 'role-permission-management',
          name: 'RolePermissionManagement',
          component: () => import('@/views/role-permission-management/index.vue'),
          meta: { title: '角色管理', icon: 'Key' }
        },
        {
          path: 'permission-management',
          name: 'PermissionManagement',
          component: () => import('@/views/permission-management/index.vue'),
          meta: { title: '权限管理', icon: 'Lock' }
        },
        {
          path: 'help',
          name: 'Help',
          component: () => import('@/views/help/index.vue'),
          meta: { title: '帮助中心', icon: 'QuestionFilled' }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/error/404.vue')
    }
  ]
});

// 路由守卫
router.beforeEach((to, _from, next) => {
  const userStore = useUserStore();
  
  console.log('[路由守卫] 访问:', to.path, '登录状态:', userStore.isLoggedIn, 'token:', userStore.token ? '存在' : '无');
  
  if (to.meta.public) {
    // 公开页面直接访问
    next();
  } else if (!userStore.isLoggedIn) {
    // 未登录跳转到登录页
    console.log('[路由守卫] 未登录，跳转到登录页');
    next('/login');
  } else {
    // 已登录正常访问
    next();
  }
});

export default router;
