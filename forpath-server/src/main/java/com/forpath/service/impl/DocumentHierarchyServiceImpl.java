package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.DocumentHierarchy;
import com.forpath.repository.DocumentHierarchyRepository;
import com.forpath.service.DocumentHierarchyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.Predicate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DocumentHierarchyServiceImpl implements DocumentHierarchyService {

    private final DocumentHierarchyRepository repository;

    @Override
    @Transactional
    public boolean initializeStandardHierarchy() {
        if (repository.count() > 0) {
            repository.deleteAll();
        }

        // ========== LEVEL_1: 质量手册 ==========
        DocumentHierarchy qm = saveNode("病理科质量管理手册", "QM-PATH-2023", "LEVEL_1", null, 1,
                "依据 CNAS-CL02:2022 (ISO 15189:2022) 建立的病理科质量管理体系手册，覆盖组织病理、细胞病理、免疫组化、分子病理、术中冰冻及电镜诊断", "PUBLISHED", "4.1", "通用要求", true);

        // ========== LEVEL_2: 程序文件（23个）==========
        Map<String, DocumentHierarchy> qpMap = new LinkedHashMap<>();
        int q = 1;
        qpMap.put("QP-4.3",  saveNode("文件控制程序", "QP-4.3", "LEVEL_2", qm.getId(), q++,
                "规定病理科所有文件和记录的编制、审批、发放、更改、作废和归档控制", "PUBLISHED", "4.3", "文件控制", true));
        qpMap.put("QP-4.4",  saveNode("标本接收与验收程序", "QP-4.4", "LEVEL_2", qm.getId(), q++,
                "规定病理标本（组织、细胞、术中冰冻、电镜、分子检测等）的接收、验收、标识和登记", "PUBLISHED", "4.4", "服务协议", true));
        qpMap.put("QP-4.5",  saveNode("不合格标本处理程序", "QP-4.5", "LEVEL_2", qm.getId(), q++,
                "规定不合格标本的识别、记录、反馈科室、处置和预防措施", "PUBLISHED", "4.5", "外部提供的过程", true));
        qpMap.put("QP-5.2a", saveNode("组织处理与制片程序", "QP-5.2a", "LEVEL_2", qm.getId(), q++,
                "规定组织标本的固定、脱水、透明、浸蜡、包埋、切片等全流程", "PUBLISHED", "5.2", "设施和环境", true));
        qpMap.put("QP-5.2b", saveNode("HE染色程序", "QP-5.2b", "LEVEL_2", qm.getId(), q++,
                "规定苏木精-伊红（HE）染色的操作规范、质控要求和结果判读", "PUBLISHED", "5.2", "设施和环境", true));
        qpMap.put("QP-5.2c", saveNode("特殊染色程序", "QP-5.2c", "LEVEL_2", qm.getId(), q++,
                "规定PAS、Masson三色、网织纤维、抗酸、抗酸、油红O等特殊染色", "PUBLISHED", "5.2", "设施和环境", true));
        qpMap.put("QP-5.2d", saveNode("免疫组化染色程序", "QP-5.2d", "LEVEL_2", qm.getId(), q++,
                "规定免疫组化（IHC）抗体选择、染色流程、阳性对照设置和结果判读，含PD-L1检测", "PUBLISHED", "5.2", "设施和环境", true));
        qpMap.put("QP-5.2e", saveNode("术中冰冻快速诊断程序", "QP-5.2e", "LEVEL_2", qm.getId(), q++,
                "规定术中冰冻切片的申请、取材、制片、诊断、报告和危急值通报全流程", "PUBLISHED", "5.2", "设施和环境", true));
        qpMap.put("QP-5.2f", saveNode("细胞学制片与诊断程序", "QP-5.2f", "LEVEL_2", qm.getId(), q++,
                "规定液基薄层细胞学（TCT）、细胞块、细胞涂片、FNA的制片和诊断流程，含大规模筛查", "PUBLISHED", "5.2", "设施和环境", true));
        qpMap.put("QP-5.2g", saveNode("电子显微镜检查程序", "QP-5.2g", "LEVEL_2", qm.getId(), q++,
                "规定透射电镜（TEM）和扫描电镜（SEM）标本制备、染色、成像和诊断流程，用于肾脏、肌肉、神经超微结构", "PUBLISHED", "5.2", "设施和环境", true));
        qpMap.put("QP-5.5",  saveNode("病理诊断与报告程序", "QP-5.5", "LEVEL_2", qm.getId(), q++,
                "规定病理诊断的分级审核、报告格式、签发权限、修改程序和报告时限", "PUBLISHED", "5.5", "检验过程", true));
        qpMap.put("QP-5.6",  saveNode("病理会诊与借片程序", "QP-5.6", "LEVEL_2", qm.getId(), q++,
                "规定院内外病理会诊、蜡块/切片借出与归还、会诊意见记录", "PUBLISHED", "5.6", "检验后过程", true));
        qpMap.put("QP-5.7a", saveNode("分子病理检测程序", "QP-5.7a", "LEVEL_2", qm.getId(), q++,
                "规定FISH、PCR、原位杂交（ISH）、甲基化、EBER-ISH、HPV分型等分子检测", "PUBLISHED", "5.7", "检验后过程", true));
        qpMap.put("QP-5.7b", saveNode("高通量测序（NGS）检测程序", "QP-5.7b", "LEVEL_2", qm.getId(), q++,
                "规定NGS标本处理、文库制备、上机测序、生物信息学分析和报告解读", "PUBLISHED", "5.7", "检验后过程", true));
        qpMap.put("QP-5.7c", saveNode("液体活检与ctDNA检测程序", "QP-5.7c", "LEVEL_2", qm.getId(), q++,
                "规定循环肿瘤DNA（ctDNA）液体活检的采血、血浆分离、DNA提取、检测和报告", "PUBLISHED", "5.7", "检验后过程", true));
        qpMap.put("QP-5.8",  saveNode("质量控制程序", "QP-5.8", "LEVEL_2", qm.getId(), q++,
                "规定室内质控（染色质控、诊断质控、细胞学筛查质控）、室间质评、质控数据分析", "PUBLISHED", "5.8", "结果报告", true));
        qpMap.put("QP-5.9",  saveNode("生物安全与防护程序", "QP-5.9", "LEVEL_2", qm.getId(), q++,
                "规定甲醛、二甲苯、DAB、EBER等危险化学品管理，感染性标本处理，个人防护", "PUBLISHED", "5.9", "结果发布", true));
        qpMap.put("QP-5.10", saveNode("仪器设备管理程序", "QP-5.10", "LEVEL_2", qm.getId(), q++,
                "规定切片机、包埋机、染色机、显微镜、电镜、PCR仪、测序仪等设备的验收、校准和维护", "PUBLISHED", "5.10", "实验室信息", true));
        qpMap.put("QP-5.11", saveNode("试剂与耗材管理程序", "QP-5.11", "LEVEL_2", qm.getId(), q++,
                "规定试剂和耗材的供应商评估、验收、储存、使用和效期管理", "PUBLISHED", "5.11", "实验室信息", true));
        qpMap.put("QP-4.9",  saveNode("投诉与不符合工作处理程序", "QP-4.9", "LEVEL_2", qm.getId(), q++,
                "规定投诉接收、不符合工作识别、纠正措施、预防措施和持续改进", "PUBLISHED", "4.9", "不符合工作", true));
        qpMap.put("QP-4.10", saveNode("大规模细胞学筛查管理程序", "QP-4.10", "LEVEL_2", qm.getId(), q++,
                "规定宫颈癌等大规模细胞学筛查的标本管理、诊断流程、阳性率监控和质量评估", "PUBLISHED", "4.10", "记录控制", true));
        qpMap.put("QP-4.14", saveNode("内部审核程序", "QP-4.14", "LEVEL_2", qm.getId(), q++,
                "规定内部质量审核的策划、实施、不符合项跟踪和关闭", "PUBLISHED", "4.14", "内部审核", true));
        qpMap.put("QP-4.15", saveNode("持续改进与管理评审程序", "QP-4.15", "LEVEL_2", qm.getId(), q++,
                "规定管理评审、数据分析、质量指标监控和持续改进措施", "PUBLISHED", "4.15", "管理评审", true));

        // ========== LEVEL_3: 作业指导书/SOP（38个）==========
        List<DocumentHierarchy> l3 = new ArrayList<>();
        int s = 1;

        // 组织处理
        l3.add(saveNode("组织标本固定SOP", "SOP-FX-" + pad(s++), "LEVEL_3", qpMap.get("QP-4.4").getId(), 1, "不同类型组织标本（活检、切除、内镜、电镜）的固定液选择、固定时间和固定比例", "DRAFT", "4.4.1", "标本固定", true));
        l3.add(saveNode("组织脱水透明浸蜡SOP", "SOP-TS-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2a").getId(), 1, "全自动脱水机的程序设置、试剂更换周期和组织脱水质量标准", "DRAFT", "5.2.1", "组织处理", true));
        l3.add(saveNode("石蜡包埋SOP", "SOP-BM-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2a").getId(), 2, "包埋方向、包埋温度、冷台冷却时间和包埋质量控制", "DRAFT", "5.2.2", "组织包埋", true));
        l3.add(saveNode("组织切片SOP（3-5μm）", "SOP-QP-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2a").getId(), 3, "轮转式切片机的操作、切片厚度、展片温度和切片质量控制", "DRAFT", "5.2.3", "组织切片", true));

        // 染色
        l3.add(saveNode("HE染色SOP", "SOP-HE-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2b").getId(), 1, "苏木精-伊红染色的染色时间、分化、返蓝、脱水、透明和封片流程", "DRAFT", "5.2.4", "HE染色", true));
        l3.add(saveNode("PAS特殊染色SOP", "SOP-PAS-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2c").getId(), 1, "过碘酸-雪夫染色的操作步骤、阳性对照和结果判读", "DRAFT", "5.2.5", "特殊染色", true));
        l3.add(saveNode("Masson三色染色SOP", "SOP-MS-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2c").getId(), 2, "Masson三色染色的操作步骤、胶原纤维和肌纤维区分判读", "DRAFT", "5.2.6", "特殊染色", true));
        l3.add(saveNode("网状纤维染色SOP", "SOP-WW-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2c").getId(), 3, "Gomori银染法显示网状纤维的操作和判读", "DRAFT", "5.2.7", "特殊染色", true));

        // 免疫组化
        l3.add(saveNode("免疫组化EnVision二步法SOP", "SOP-IHC-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2d").getId(), 1, "EnVision二步法免疫组化的抗原修复、一抗孵育、二抗孵育、DAB显色和复染", "DRAFT", "5.2.8", "免疫组化", true));
        l3.add(saveNode("免疫组化SP法SOP", "SOP-IHC-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2d").getId(), 2, "链霉菌抗生物素蛋白-过氧化物酶连结法（SP法）的操作步骤和质控", "DRAFT", "5.2.9", "免疫组化", true));
        l3.add(saveNode("PD-L1表达检测SOP（22C3/28-8）", "SOP-IHC-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2d").getId(), 3, "PD-L1免疫组化检测的标本要求、染色流程、CPS/TPS评分和报告规范", "DRAFT", "5.2.10", "免疫组化", true));
        l3.add(saveNode("免疫组化抗体选择与应用SOP", "SOP-IHC-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2d").getId(), 4, "常用免疫组化抗体的选择原则、稀释比例、阳性定位和结果判读", "DRAFT", "5.2.11", "免疫组化", true));

        // 术中冰冻
        l3.add(saveNode("术中冰冻切片与快速诊断SOP", "SOP-FR-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2e").getId(), 1, "术中冰冻标本的取材、OCT包埋、切片、快速固定、快速HE染色和诊断报告时限", "DRAFT", "5.2.12", "术中冰冻", true));
        l3.add(saveNode("术中冰冻危急值通报SOP", "SOP-FR-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2e").getId(), 2, "术中冰冻发现恶性肿瘤等危急值的电话通报流程、记录和确认", "DRAFT", "5.2.13", "术中冰冻", true));
        l3.add(saveNode("乳腺术中冰冻诊断SOP", "SOP-FR-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2e").getId(), 3, "乳腺肿瘤术中冰冻的取材要点、诊断标准和报告规范", "DRAFT", "5.2.14", "术中冰冻", true));
        l3.add(saveNode("甲状腺术中冰冻诊断SOP", "SOP-FR-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2e").getId(), 4, "甲状腺肿瘤术中冰冻的取材要点、诊断标准和报告规范", "DRAFT", "5.2.15", "术中冰冻", true));
        l3.add(saveNode("术中冰冻与石蜡诊断符合率分析SOP", "SOP-FR-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2e").getId(), 5, "定期对比术中冰冻与术后石蜡诊断，计算符合率并分析不符合原因", "DRAFT", "5.2.16", "术中冰冻", true));

        // 细胞学
        l3.add(saveNode("液基薄层细胞学（TCT）制片SOP", "SOP-TCT-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2f").getId(), 1, "宫颈脱落细胞学标本的液基薄层制片、染色和封片操作流程", "DRAFT", "5.2.17", "细胞学", true));
        l3.add(saveNode("宫颈TCT大规模筛查SOP", "SOP-TCT-" + pad(s++), "LEVEL_3", qpMap.get("QP-4.10").getId(), 1, "宫颈癌筛查项目的高通量TCT制片、筛查流程、阳性率监控和质量评估", "DRAFT", "4.10.1", "细胞学筛查", true));
        l3.add(saveNode("细胞块制备SOP", "SOP-XBK-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2f").getId(), 2, "胸腹水、尿液等液基标本的细胞块制备、包埋、切片和染色流程", "DRAFT", "5.2.18", "细胞学", true));
        l3.add(saveNode("细针穿刺细胞学（FNA）SOP", "SOP-FNA-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2f").getId(), 3, "甲状腺、淋巴结、乳腺等部位细针穿刺标本的采集、涂片、固定和染色", "DRAFT", "5.2.19", "细胞学", true));
        l3.add(saveNode("FNA标本充分性评估SOP", "SOP-FNA-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2f").getId(), 4, "甲状腺FNA的Bethesda系统评估标准和标本充分性判定", "DRAFT", "5.2.20", "细胞学", true));
        l3.add(saveNode("非妇科细胞学（胸腹水/尿液/脑脊液）SOP", "SOP-XB-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2f").getId(), 5, "非妇科细胞学标本的处理、制片、染色和诊断流程", "DRAFT", "5.2.21", "细胞学", true));
        l3.add(saveNode("细胞学筛查阳性率与组织学符合率分析SOP", "SOP-TCT-" + pad(s++), "LEVEL_3", qpMap.get("QP-4.10").getId(), 2, "定期分析TCT筛查阳性率与活检组织学诊断的符合率", "DRAFT", "4.10.2", "细胞学筛查", true));

        // 电镜
        l3.add(saveNode("透射电镜（TEM）标本制备SOP", "SOP-TEM-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2g").getId(), 1, "肾脏活检、肌肉活检、神经活检等标本的TEM固定、脱水、包埋、超薄切片（50-80nm）制备", "DRAFT", "5.2.22", "电镜", true));
        l3.add(saveNode("扫描电镜（SEM）标本制备SOP", "SOP-SEM-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2g").getId(), 2, "SEM标本的固定、脱水、临界点干燥、喷金和观察流程", "DRAFT", "5.2.23", "电镜", true));
        l3.add(saveNode("电镜醋酸铀/柠檬酸铅染色SOP", "SOP-TEM-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2g").getId(), 3, "TEM超薄切片的醋酸铀和柠檬酸铅双重染色操作和质控", "DRAFT", "5.2.24", "电镜", true));
        l3.add(saveNode("电镜结果判读与报告SOP", "SOP-TEM-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.2g").getId(), 4, "肾脏电镜（肾小球基底膜、足突）、肌肉电镜（线粒体、肌丝）的判读标准和报告规范", "DRAFT", "5.2.25", "电镜", true));

        // 分子病理
        l3.add(saveNode("FISH检测SOP", "SOP-FISH-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7a").getId(), 1, "荧光原位杂交（FISH）检测的样本处理、探针选择、杂交、洗涤和结果判读（HER2、ALK、ROS1等）", "DRAFT", "5.7.1", "分子病理", true));
        l3.add(saveNode("原位杂交（ISH）SOP", "SOP-ISH-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7a").getId(), 2, "原位杂交检测的操作步骤和结果判读（EBER、HPV等）", "DRAFT", "5.7.2", "分子病理", true));
        l3.add(saveNode("PCR检测SOP", "SOP-PCR-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7a").getId(), 3, "聚合酶链反应（PCR）检测的DNA/RNA提取、扩增、产物分析和结果判读", "DRAFT", "5.7.3", "分子病理", true));
        l3.add(saveNode("HPV基因分型检测SOP", "SOP-HPV-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7a").getId(), 4, "HPV基因分型检测的标本处理、核酸提取、扩增和结果判读", "DRAFT", "5.7.4", "分子病理", true));
        l3.add(saveNode("EB病毒原位杂交（EBER-ISH）SOP", "SOP-EBER-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7a").getId(), 5, "EBER-ISH检测的操作步骤和结果判读，用于鼻咽癌、淋巴瘤诊断", "DRAFT", "5.7.5", "分子病理", true));
        l3.add(saveNode("MSI微卫星不稳定性检测SOP", "SOP-MSI-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7a").getId(), 6, "MSI检测的标本要求、PCR扩增、毛细管电泳分析和结果判读", "DRAFT", "5.7.6", "分子病理", true));
        l3.add(saveNode("甲基化检测SOP（Septin9等）", "SOP-MET-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7a").getId(), 7, "DNA甲基化检测的标本处理、亚硫酸氢盐转化、PCR扩增和结果判读", "DRAFT", "5.7.7", "分子病理", true));
        l3.add(saveNode("NGS高通量测序标本处理与文库制备SOP", "SOP-NGS-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7b").getId(), 1, "NGS检测的标本要求、DNA提取、片段化、接头连接、文库质控和杂交捕获", "DRAFT", "5.7.8", "分子病理", true));
        l3.add(saveNode("NGS生物信息学分析与报告SOP", "SOP-NGS-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7b").getId(), 2, "NGS数据的质控、比对、变异检测、注释和临床解读报告", "DRAFT", "5.7.9", "分子病理", true));
        l3.add(saveNode("循环肿瘤DNA（ctDNA）液体活检SOP", "SOP-ctDNA-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.7c").getId(), 1, "ctDNA液体活检的采血管选择、血浆分离、cfDNA提取、检测和报告", "DRAFT", "5.7.10", "分子病理", true));

        // 诊断与质控
        l3.add(saveNode("病理诊断报告规范SOP", "SOP-BG-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.5").getId(), 1, "病理诊断报告的结构化描述、分级报告、疑难病例处理和签发流程", "DRAFT", "5.5.1", "诊断报告", true));
        l3.add(saveNode("疑难病例会诊SOP", "SOP-HZ-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.6").getId(), 1, "疑难病例的科内会诊、院外会诊、免疫组化补充和分子检测补充流程", "DRAFT", "5.6.1", "病理会诊", true));
        l3.add(saveNode("切片机使用维护SOP", "SOP-SB-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.10").getId(), 1, "轮转式切片机的日常清洁、刀片更换、厚度校准和维护保养", "DRAFT", "5.10.1", "设备维护", true));
        l3.add(saveNode("自动染色机使用维护SOP", "SOP-SB-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.10").getId(), 2, "全自动染色机的程序设置、试剂装载、日常清洁和定期维护", "DRAFT", "5.10.2", "设备维护", true));
        l3.add(saveNode("电镜设备使用维护SOP", "SOP-SB-" + pad(s++), "LEVEL_3", qpMap.get("QP-5.10").getId(), 3, "透射电镜和扫描电镜的日常操作、真空维护、灯丝更换和校准", "DRAFT", "5.10.3", "设备维护", true));

        repository.saveAll(l3);

        // ========== LEVEL_4: 记录表单（36个）==========
        List<DocumentHierarchy> l4 = new ArrayList<>();
        int r = 1;
        l4.add(saveNode("标本接收登记表", "REC-BJ-" + pad(r++), "LEVEL_4", null, 1, "记录病理标本的接收时间、患者信息、标本类型、数量和状态", "DRAFT", "4.4", "记录", true));
        l4.add(saveNode("标本处理交接记录表", "REC-BJ-" + pad(r++), "LEVEL_4", null, 2, "记录标本从接收到制片各环节的交接人员、时间和标本状态", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("不合格标本处理记录表", "REC-BJ-" + pad(r++), "LEVEL_4", null, 3, "记录不合格标本的原因、反馈科室、处理方式和预防措施", "DRAFT", "4.5", "记录", true));
        l4.add(saveNode("HE染色质控记录表", "REC-RS-" + pad(r++), "LEVEL_4", null, 4, "记录每日HE染色的质控切片结果、判读和失控处理", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("免疫组化染色记录表", "REC-RS-" + pad(r++), "LEVEL_4", null, 5, "记录每批次免疫组化染色的抗体、阳性对照、阴性对照和染色结果", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("特殊染色记录表", "REC-RS-" + pad(r++), "LEVEL_4", null, 6, "记录特殊染色的类型、操作者、染色时间和质量控制", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("术中冰冻申请单", "REC-FR-" + pad(r++), "LEVEL_4", null, 7, "记录术中冰冻申请的手术信息、临床诊断、取材部位和申请医师", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("术中冰冻诊断报告单", "REC-FR-" + pad(r++), "LEVEL_4", null, 8, "记录术中冰冻的诊断结果、报告时间、报告医师和接收护士", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("术中冰冻危急值报告记录表", "REC-FR-" + pad(r++), "LEVEL_4", null, 9, "记录术中冰冻危急值（如恶性肿瘤）的电话通报时间、接收人和确认签名", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("术中冰冻切片质量评分表", "REC-FR-" + pad(r++), "LEVEL_4", null, 10, "记录术中冰冻切片的完整性、皱褶、刀痕、染色质量等评分", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("术中冰冻与石蜡诊断对照表", "REC-FR-" + pad(r++), "LEVEL_4", null, 11, "定期对比术中冰冻与术后石蜡诊断结果，记录符合率", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("细胞学制片记录表", "REC-XB-" + pad(r++), "LEVEL_4", null, 12, "记录细胞学标本的制片方法、染色批号、操作者和制片质量", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("细胞学诊断报告单（TBS系统）", "REC-XB-" + pad(r++), "LEVEL_4", null, 13, "记录细胞学诊断结果（TBS报告系统：NILM、ASC-US、LSIL、HSIL、SCC等）", "DRAFT", "5.5", "记录", true));
        l4.add(saveNode("宫颈TCT筛查结果登记表", "REC-TCT-" + pad(r++), "LEVEL_4", null, 14, "记录大规模宫颈癌筛查项目的TCT结果和随访信息", "DRAFT", "4.10", "记录", true));
        l4.add(saveNode("TCT筛查阳性病例追踪表", "REC-TCT-" + pad(r++), "LEVEL_4", null, 15, "记录TCT阳性病例的组织学活检结果和随访状态", "DRAFT", "4.10", "记录", true));
        l4.add(saveNode("病理诊断报告单", "REC-ZD-" + pad(r++), "LEVEL_4", null, 16, "记录组织病理诊断结果、肿瘤分级分期、免疫组化结果和签发医师", "DRAFT", "5.5", "记录", true));
        l4.add(saveNode("病理会诊申请单", "REC-HZ-" + pad(r++), "LEVEL_4", null, 17, "记录会诊申请的原因、原诊断意见、会诊目的和申请人", "DRAFT", "5.6", "记录", true));
        l4.add(saveNode("病理会诊意见书", "REC-HZ-" + pad(r++), "LEVEL_4", null, 18, "记录会诊专家的诊断意见、补充检查建议和会诊签名", "DRAFT", "5.6", "记录", true));
        l4.add(saveNode("蜡块/切片借阅登记表", "REC-JY-" + pad(r++), "LEVEL_4", null, 19, "记录蜡块或切片的借出时间、借阅人、用途、预计归还时间和审批人", "DRAFT", "5.6", "记录", true));
        l4.add(saveNode("蜡块/切片归还登记表", "REC-JY-" + pad(r++), "LEVEL_4", null, 20, "记录蜡块或切片的归还时间、归还人、完好性检查和接收人", "DRAFT", "5.6", "记录", true));
        l4.add(saveNode("电镜标本接收与固定记录表", "REC-TEM-" + pad(r++), "LEVEL_4", null, 21, "记录电镜标本的接收时间、固定液、固定时间和标本类型", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("电镜超薄切片质量检查记录表", "REC-TEM-" + pad(r++), "LEVEL_4", null, 22, "记录电镜超薄切片的厚度、完整性、染色质量和成像参数", "DRAFT", "5.2", "记录", true));
        l4.add(saveNode("电镜诊断报告单", "REC-TEM-" + pad(r++), "LEVEL_4", null, 23, "记录电镜诊断结果（肾小球基底膜厚度、足突融合率、线粒体形态等）", "DRAFT", "5.5", "记录", true));
        l4.add(saveNode("室内质控失控处理记录表", "REC-QC-" + pad(r++), "LEVEL_4", null, 24, "记录室内质控失控的项目、原因分析、纠正措施和验证结果", "DRAFT", "5.8", "记录", true));
        l4.add(saveNode("室间质评结果分析表", "REC-QC-" + pad(r++), "LEVEL_4", null, 25, "记录室间质评的回报结果、偏倚分析、不合格原因和改进措施", "DRAFT", "5.8", "记录", true));
        l4.add(saveNode("切片机使用记录表", "REC-SB-" + pad(r++), "LEVEL_4", null, 26, "记录切片机的使用时间、使用者、切片项目和日常维护", "DRAFT", "5.10", "记录", true));
        l4.add(saveNode("包埋机使用记录表", "REC-SB-" + pad(r++), "LEVEL_4", null, 27, "记录包埋机的使用时间、使用者、包埋数量和日常维护", "DRAFT", "5.10", "记录", true));
        l4.add(saveNode("自动染色机使用记录表", "REC-SB-" + pad(r++), "LEVEL_4", null, 28, "记录自动染色机的程序名称、运行时间、试剂批号和日常维护", "DRAFT", "5.10", "记录", true));
        l4.add(saveNode("电镜设备使用记录表", "REC-SB-" + pad(r++), "LEVEL_4", null, 29, "记录电镜设备的使用时间、使用者、标本类型和日常维护", "DRAFT", "5.10", "记录", true));
        l4.add(saveNode("生物安全检查记录表", "REC-AQ-" + pad(r++), "LEVEL_4", null, 30, "记录生物安全柜、通风系统、个人防护和危险化学品检查情况", "DRAFT", "5.9", "记录", true));
        l4.add(saveNode("危急值报告记录表", "REC-WJ-" + pad(r++), "LEVEL_4", null, 31, "记录病理危急值（如术中冰冻恶性）的报告时间、接收人、报告内容和确认", "DRAFT", "5.8", "记录", true));
        l4.add(saveNode("试剂验收与储存记录表", "REC-SJ-" + pad(r++), "LEVEL_4", null, 32, "记录试剂的验收日期、批号、有效期、储存条件和验收人", "DRAFT", "5.11", "记录", true));
        l4.add(saveNode("耗材领用记录表", "REC-SJ-" + pad(r++), "LEVEL_4", null, 33, "记录耗材的领用日期、名称、数量、领用人和审批人", "DRAFT", "5.11", "记录", true));
        l4.add(saveNode("NGS检测申请单与知情同意书", "REC-NGS-" + pad(r++), "LEVEL_4", null, 34, "记录NGS检测的临床信息、检测项目、患者知情同意和签字", "DRAFT", "5.7", "记录", true));
        l4.add(saveNode("NGS文库制备与质控记录表", "REC-NGS-" + pad(r++), "LEVEL_4", null, 35, "记录NGS文库制备的浓度、片段大小、 adapter二聚体和质控结果", "DRAFT", "5.7", "记录", true));
        l4.add(saveNode("ctDNA液体活检记录表", "REC-ctDNA-" + pad(r++), "LEVEL_4", null, 36, "记录ctDNA检测的采血时间、血浆分离、cfDNA浓度、检测结果和报告", "DRAFT", "5.7", "记录", true));
        l4.add(saveNode("人员培训考核记录表", "REC-RY-" + pad(r++), "LEVEL_4", null, 37, "记录人员的培训内容、考核成绩、授权项目和培训日期", "DRAFT", "5.1", "记录", true));
        l4.add(saveNode("持续改进措施跟踪表", "REC-GJ-" + pad(r++), "LEVEL_4", null, 38, "记录质量问题的描述、原因分析、纠正措施、责任人和完成时间", "DRAFT", "4.15", "记录", true));
        l4.add(saveNode("病理档案归档清单", "REC-DA-" + pad(r++), "LEVEL_4", null, 39, "记录病理报告、蜡块、切片、申请单的归档位置和保存期限", "DRAFT", "4.10", "记录", true));

        repository.saveAll(l4);
        return true;
    }

    private String pad(int n) {
        return String.format("%03d", n);
    }

    private DocumentHierarchy saveNode(String name, String code, String level, Long parentId, int sortOrder,
                                       String description, String status, String isoClause, String isoClauseDesc, boolean isRequired) {
        DocumentHierarchy node = new DocumentHierarchy();
        node.setName(name);
        node.setCode(code);
        node.setDocumentLevel(level);
        node.setParentId(parentId);
        node.setSortOrder(sortOrder);
        node.setDescription(description);
        node.setStatus(status);
        node.setIsoClause(isoClause);
        node.setIsoClauseDesc(isoClauseDesc);
        node.setIsRequired(isRequired);
        return repository.save(node);
    }

    @Override
    public List<Map<String, Object>> getTree() {
        List<DocumentHierarchy> allNodes = repository.findAllByOrderBySortOrderAsc();
        return buildTree(allNodes, null);
    }

    private List<Map<String, Object>> buildTree(List<DocumentHierarchy> allNodes, Long parentId) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (DocumentHierarchy node : allNodes) {
            if (Objects.equals(node.getParentId(), parentId)) {
                Map<String, Object> map = new LinkedHashMap<>();
                map.put("id", node.getId());
                map.put("name", node.getName());
                map.put("code", node.getCode());
                map.put("documentLevel", node.getDocumentLevel());
                map.put("type", node.getType());
                map.put("parentId", node.getParentId());
                map.put("sortOrder", node.getSortOrder());
                map.put("description", node.getDescription());
                map.put("status", node.getStatus());
                map.put("isoClause", node.getIsoClause());
                map.put("isoClauseDesc", node.getIsoClauseDesc());
                map.put("isRequired", node.getIsRequired());
                map.put("createTime", node.getCreateTime());
                map.put("children", buildTree(allNodes, node.getId()));
                result.add(map);
            }
        }
        return result;
    }

    @Override
    public Map<String, Object> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        long total = repository.count();
        stats.put("total", total);
        stats.put("level1", repository.countByDocumentLevel("LEVEL_1"));
        stats.put("level2", repository.countByDocumentLevel("LEVEL_2"));
        stats.put("level3", repository.countByDocumentLevel("LEVEL_3"));
        stats.put("level4", repository.countByDocumentLevel("LEVEL_4"));
        stats.put("active", repository.countByStatus("PUBLISHED"));
        stats.put("inactive", total - repository.countByStatus("PUBLISHED"));
        return stats;
    }

    @Override
    @Transactional
    public DocumentHierarchy create(DocumentHierarchy hierarchy) {
        if (hierarchy.getStatus() == null) {
            hierarchy.setStatus("DRAFT");
        }
        return repository.save(hierarchy);
    }

    @Override
    @Transactional
    public DocumentHierarchy update(Long id, DocumentHierarchy hierarchy) {
        DocumentHierarchy existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("文档层级不存在: " + id));
        existing.setName(hierarchy.getName());
        existing.setCode(hierarchy.getCode());
        existing.setDocumentLevel(hierarchy.getDocumentLevel());
        existing.setType(hierarchy.getType());
        existing.setParentId(hierarchy.getParentId());
        existing.setSortOrder(hierarchy.getSortOrder());
        existing.setDescription(hierarchy.getDescription());
        existing.setStatus(hierarchy.getStatus());
        existing.setIsoClause(hierarchy.getIsoClause());
        existing.setIsoClauseDesc(hierarchy.getIsoClauseDesc());
        existing.setIsRequired(hierarchy.getIsRequired());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        List<DocumentHierarchy> children = repository.findByParentIdOrderBySortOrderAsc(id);
        for (DocumentHierarchy child : children) {
            delete(child.getId());
        }
        repository.deleteById(id);
    }

    @Override
    public DocumentHierarchy getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("文档层级不存在: " + id));
    }

    @Override
    public PageResult<DocumentHierarchy> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<DocumentHierarchy> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.or(
                    cb.like(root.get("name"), "%" + keyword + "%"),
                    cb.like(root.get("code"), "%" + keyword + "%"),
                    cb.like(root.get("description"), "%" + keyword + "%")
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<DocumentHierarchy> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }
}
