package com.forpath.config;

import com.forpath.entity.Role;
import com.forpath.entity.Specimen;
import com.forpath.entity.User;
import com.forpath.enums.UserStatus;
import com.forpath.repository.RoleRepository;
import com.forpath.repository.SpecimenRepository;
import com.forpath.repository.UserRepository;
import com.forpath.service.QualityMetricService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final QualityMetricService qualityMetricService;
    private final SpecimenRepository specimenRepository;

    @Value("${app.initializer.default-password:}")
    private String defaultPassword;

    @Value("${app.initializer.enable-demo-data:true}")
    private boolean enableDemoData;

    @Override
    @Transactional
    public void run(String... args) {
        // 初始化角色
        Role adminRole = initRoles();
        
        // 初始化用户
        initUsers(adminRole);
        
        // 初始化质控指标
        initQualityMetrics();
        
        // 初始化标本数据（演示数据，生产环境可关闭）
        if (enableDemoData) {
            initSpecimens();
        }

        log.info("数据初始化检查完成");
    }
    
    private Role initRoles() {
        if (roleRepository.count() > 0) {
            return roleRepository.findByRoleCode("ADMIN")
                    .orElseThrow(() -> new RuntimeException("ADMIN角色不存在"));
        }
        Role adminRole = createRole("ADMIN", "系统管理员", "系统超级管理员，拥有所有权限");
        createRole("DIRECTOR", "科主任", "病理科主任");
        createRole("DOCTOR", "医师", "病理医师");
        createRole("TECHNICIAN", "技师", "病理技师");
        log.info("默认角色初始化完成");
        return adminRole;
    }
    
    private void initUsers(Role adminRole) {
        if (userRepository.count() > 0) {
            return;
        }
        User admin = new User();
        admin.setUsername("admin");
        String initPassword = defaultPassword;
        if (initPassword == null || initPassword.isEmpty()) {
            initPassword = java.util.UUID.randomUUID().toString().substring(0, 12);
        }
        admin.setPassword(passwordEncoder.encode(initPassword));
        admin.setRealName("系统管理员");
        admin.setEmail("admin@forpath.com");
        admin.setStatus(UserStatus.ACTIVE);
        admin.setDepartment("信息科");
        admin.setPosition("系统管理员");
        admin.getRoles().add(adminRole);
        userRepository.save(admin);
        log.info("默认用户初始化完成，账号：admin（密码已配置，请通过环境变量 INIT_DEFAULT_PASSWORD 查看或修改）");
    }
    
    private void initQualityMetrics() {
        // QualityMetricService 内部已实现幂等性检查
        qualityMetricService.initializeMetrics();
    }
    
    private void initSpecimens() {
        if (specimenRepository.count() > 0) {
            return;
        }
        initializeSpecimens();
        log.info("演示标本数据初始化完成");
    }

    private Role createRole(String code, String name, String desc) {
        Role role = new Role();
        role.setRoleCode(code);
        role.setRoleName(name);
        role.setDescription(desc);
        return roleRepository.save(role);
    }

    private void initializeSpecimens() {
        // 标本1: 组织标本 - 已完成
        createSpecimen(
            "SP20240301001", "张三", "2024001", "男", 56,
            "胃窦黏膜活检组织", "组织", "胃肠外科", "李医生",
            "胃窦", "张医生", "胃镜下见胃窦黏膜充血水肿，取材2块",
            "慢性胃炎", LocalDateTime.now().minusDays(2),
            true, LocalDateTime.now().minusDays(2).plusHours(2),
            "10%中性福尔马林", "已完成", "普通",
            true, null, 5, "B20240301001",
            "P20240301001", LocalDateTime.now().minusDays(2),
            "患者有长期胃病史", "王技师",
            LocalDateTime.now().minusDays(1)
        );

        // 标本2: 快速冰冻 - 已完成
        createSpecimen(
            "SP20240301002", "李四", "2024002", "女", 62,
            "右肺上叶切除标本", "快速冰冻", "胸外科", "张医生",
            "右肺上叶", "刘医生", "术中送检，疑似肺癌",
            "肺部占位", LocalDateTime.now().minusDays(1),
            true, LocalDateTime.now().minusDays(1).plusMinutes(30),
            "10%中性福尔马林", "已完成", "加急",
            true, null, 8, "B20240301002",
            "P20240301002", LocalDateTime.now().minusDays(1),
            "术中冰冻提示腺癌，已行肺叶切除", "陈技师",
            LocalDateTime.now()
        );

        // 标本3: 细胞学 - 待诊断
        createSpecimen(
            "SP20240301003", "王五", "2024003", "女", 35,
            "宫颈液基细胞学", "细胞", "妇科", "王医生",
            "宫颈", "赵医生", "TCT检查，HPV阳性",
            "宫颈病变筛查", LocalDateTime.now().minusHours(8),
            true, LocalDateTime.now().minusHours(8).plusMinutes(15),
            "95%酒精", "待诊断", "普通",
            true, null, 3, "B20240301003",
            null, LocalDateTime.now().minusHours(8),
            "患者30岁，HPV16阳性", "李技师",
            null
        );

        // 标本4: 组织标本 - 已染色
        createSpecimen(
            "SP20240301004", "赵六", "2024004", "男", 48,
            "前列腺穿刺活检", "组织", "泌尿外科", "刘医生",
            "前列腺", "陈医生", "PSA升高，穿刺12针",
            "PSA升高待查", LocalDateTime.now().minusDays(3),
            true, LocalDateTime.now().minusDays(3).plusHours(1),
            "10%中性福尔马林", "已染色", "普通",
            true, null, 12, "B20240301004",
            "P20240301004", LocalDateTime.now().minusDays(3),
            "12针穿刺标本，分别标记", "周技师",
            null
        );

        // 标本5: 组织标本 - 固定中
        createSpecimen(
            "SP20240301005", "钱七", "2024005", "女", 28,
            "乳腺肿块切除标本", "组织", "普外科", "孙医生",
            "左乳", "钱医生", "左乳肿块，直径2cm",
            "乳腺肿块", LocalDateTime.now().minusHours(4),
            false, null,
            null, "固定中", "普通",
            true, null, null, null,
            null, LocalDateTime.now().minusHours(4),
            "术中快速冰冻提示良性，待常规病理确认", null,
            null
        );

        // 标本6: 细胞学 - 已染色
        createSpecimen(
            "SP20240301006", "孙八", "2024006", "男", 52,
            "支气管镜刷检细胞", "细胞", "呼吸内科", "周医生",
            "支气管", "吴医生", "咳嗽3个月，痰中带血",
            "肺部阴影待查", LocalDateTime.now().minusDays(2),
            true, LocalDateTime.now().minusDays(2).plusMinutes(20),
            "95%酒精", "已染色", "加急",
            true, null, 2, "B20240301006",
            null, LocalDateTime.now().minusDays(2),
            "刷检3张涂片", "郑技师",
            null
        );

        // 标本7: 组织标本 - 切片中
        createSpecimen(
            "SP20240301007", "周九", "2024007", "女", 41,
            "甲状腺切除标本", "组织", "普外科", "吴医生",
            "甲状腺右叶", "郑医生", "甲状腺结节，直径1.5cm",
            "甲状腺结节", LocalDateTime.now().minusDays(1),
            true, LocalDateTime.now().minusDays(1).plusHours(1),
            "10%中性福尔马林", "切片中", "普通",
            true, null, 6, "B20240301007",
            "P20240301007", LocalDateTime.now().minusDays(1),
            "术中冰冻提示乳头状癌，已行甲状腺切除", null,
            null
        );

        // 标本8: 外院会诊 - 待诊断
        createSpecimen(
            "SP20240301008", "吴十", "2024008", "男", 65,
            "外院病理切片会诊", "外院会诊", "肿瘤科", "陈医生",
            "淋巴结", null, "外院诊断淋巴瘤，申请会诊",
            "淋巴瘤待确诊", LocalDateTime.now().minusHours(6),
            true, null,
            null, "待诊断", "普通",
            true, null, 10, null,
            null, LocalDateTime.now().minusHours(6),
            "携带外院HE切片10张，免疫组化片5张", null,
            null
        );

        // 标本9: 快速冰冻 - 诊断中
        createSpecimen(
            "SP20240301009", "郑一", "2024009", "女", 38,
            "卵巢肿块切除标本", "快速冰冻", "妇产科", "林医生",
            "左侧卵巢", "黄医生", "术中送检，卵巢肿块",
            "卵巢占位", LocalDateTime.now().minusHours(2),
            true, LocalDateTime.now().minusHours(2).plusMinutes(30),
            "10%中性福尔马林", "诊断中", "加急",
            true, null, 4, "B20240301009",
            "P20240301009", LocalDateTime.now().minusHours(2),
            "术中送检，待快速病理结果", "林技师",
            null
        );

        // 标本10: 组织标本 - 不合格
        createSpecimen(
            "SP20240301010", "王二", "2024010", "男", 45,
            "皮肤活检组织", "组织", "皮肤科", "黄医生",
            "背部皮肤", "赵医生", "皮疹待查",
            "皮疹待查", LocalDateTime.now().minusHours(10),
            false, null,
            null, "待接收", "普通",
            false, "标本固定不及时，组织自溶", null, null,
            null, LocalDateTime.now().minusHours(10),
            "送检时间延迟超过4小时", null,
            null
        );
    }

    private void createSpecimen(
            String specimenNo, String patientName, String patientId, String gender, Integer age,
            String specimenName, String type, String department, String doctor,
            String site, String collector, String description, String clinicalDiagnosis,
            LocalDateTime receiveTime, Boolean fixed, LocalDateTime fixationTime,
            String fixativeType, String status, String urgency,
            Boolean qualified, String unqualifiedReason, Integer slideCount, String blockNo,
            String pathologyNo, LocalDateTime collectionDate, String remarks, String receiver,
            LocalDateTime completionTime) {
        
        Specimen specimen = new Specimen();
        specimen.setSpecimenNo(specimenNo);
        specimen.setPatientName(patientName);
        specimen.setPatientId(patientId);
        specimen.setGender(gender);
        specimen.setAge(age);
        specimen.setSpecimenName(specimenName);
        specimen.setType(type);
        specimen.setDepartment(department);
        specimen.setDoctor(doctor);
        specimen.setSite(site);
        specimen.setCollector(collector);
        specimen.setDescription(description);
        specimen.setClinicalDiagnosis(clinicalDiagnosis);
        specimen.setReceiveTime(receiveTime);
        specimen.setFixed(fixed);
        specimen.setFixationTime(fixationTime);
        specimen.setFixativeType(fixativeType);
        specimen.setStatus(status);
        specimen.setUrgency(urgency);
        specimen.setQualified(qualified);
        specimen.setUnqualifiedReason(unqualifiedReason);
        specimen.setSlideCount(slideCount);
        specimen.setBlockNo(blockNo);
        specimen.setPathologyNo(pathologyNo);
        specimen.setCollectionDate(collectionDate);
        specimen.setRemarks(remarks);
        specimen.setReceiver(receiver);
        specimen.setCompletionTime(completionTime);
        
        specimenRepository.save(specimen);
    }
}
