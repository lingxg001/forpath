package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.CriticalValue;
import com.forpath.entity.LegalEntity;
import com.forpath.entity.Personnel;
import com.forpath.entity.Equipment;
import com.forpath.entity.Specimen;
import com.forpath.repository.CriticalValueRepository;
import com.forpath.repository.LegalEntityRepository;
import com.forpath.service.PersonnelService;
import com.forpath.service.EquipmentService;
import com.forpath.service.SpecimenService;
import com.forpath.service.LicenseService;
import com.forpath.service.DocumentHierarchyService;
import lombok.RequiredArgsConstructor;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 内部 API 统一入口
 * 为前端 /api/internal/* 路径提供兼容支持
 */
@RestController
@RequestMapping("/api/internal")
@RequiredArgsConstructor
public class InternalController {

    private final PersonnelService personnelService;
    private final EquipmentService equipmentService;
    private final SpecimenService specimenService;
    private final LicenseService licenseService;
    private final DocumentHierarchyService documentHierarchyService;
    private final LegalEntityRepository legalEntityRepository;

    @PostConstruct
    public void initLegalEntities() {
        if (legalEntityRepository.count() == 0) {
            LegalEntity e1 = new LegalEntity();
            e1.setCode("LE001");
            e1.setName("XX医院病理科");
            e1.setType("医院科室");
            e1.setCreditCode("00000000000000000X");
            e1.setLegalRepresentative("待填写");
            e1.setStatus("正常");
            e1.setAddress("待填写");
            e1.setContactPhone("0000-00000000");
            e1.setContactEmail("待填写@example.com");

            LegalEntity e2 = new LegalEntity();
            e2.setCode("LE002");
            e2.setName("XX病理诊断中心");
            e2.setType("诊断中心");
            e2.setCreditCode("00000000000000000Y");
            e2.setLegalRepresentative("待填写");
            e2.setStatus("正常");
            e2.setAddress("待填写");
            e2.setContactPhone("0000-00000000");
            e2.setContactEmail("待填写@example.com");

            legalEntityRepository.saveAll(List.of(e1, e2));
        }
    }
    private final CriticalValueRepository criticalValueRepository;

    // ====== 真实业务接口 ======

    @GetMapping("/personnel")
    public Result<PageResult<Personnel>> getPersonnel(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword) {
        return Result.success(personnelService.getPage(page, size, keyword));
    }

    @GetMapping("/equipment")
    public Result<PageResult<Equipment>> getEquipment(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword) {
        return Result.success(equipmentService.getPage(page, size, keyword, null));
    }

    @GetMapping("/specimens")
    public Result<PageResult<Specimen>> getSpecimens(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        return Result.success(specimenService.list(null, null, null, null, null, null, null, pageable));
    }

    @GetMapping("/system/trial/status")
    public Result<Map<String, Object>> getTrialStatus() {
        Map<String, Object> result = new HashMap<>();
        var licenseOpt = licenseService.getCurrentLicense();

        if (licenseOpt.isEmpty()) {
            result.put("status", "NO_LICENSE");
            result.put("message", "未激活");
            return Result.success(result);
        }

        var license = licenseOpt.get();
        if (!license.isValid()) {
            result.put("status", "EXPIRED");
            result.put("message", "已过期");
            return Result.success(result);
        }

        result.put("status", "ACTIVE");
        result.put("licenseType", license.getLicenseType());
        result.put("licenseTypeDesc", license.getLicenseType().getDescription());
        result.put("remainingDays", license.getRemainingDays());
        result.put("isTrial", license.getLicenseType().name().equals("TRIAL"));
        result.put("message", license.isExpiringSoon() ? "即将过期" : "正常使用");
        return Result.success(result);
    }

    // ====== 文档层级管理（真实业务接口）======

    @PostMapping("/document-hierarchies/initialize")
    public Result<Map<String, Object>> initializeDocumentHierarchy() {
        boolean success = documentHierarchyService.initializeStandardHierarchy();
        Map<String, Object> result = new HashMap<>();
        result.put("initialized", success);
        result.put("version", "1.0.0");
        result.put("message", "标准文件体系初始化成功");
        return Result.success(result);
    }

    @GetMapping("/document-hierarchies/tree")
    public Result<List<Map<String, Object>>> getDocumentHierarchyTree() {
        return Result.success(documentHierarchyService.getTree());
    }

    @GetMapping("/document-hierarchies/statistics")
    public Result<Map<String, Object>> getDocumentHierarchyStatistics() {
        return Result.success(documentHierarchyService.getStatistics());
    }

    // ====== 危急值管理 ======

    @PostConstruct
    public void initCriticalValues() {
        if (criticalValueRepository.count() > 0) {
            return;
        }
        createCriticalValue("P20240301001", "患者甲", "术中快速冰冻", "乳腺肿块术中快速冰冻诊断：浸润性导管癌（恶性），与术前穿刺良性结果不符", "待报告");
        createCriticalValue("P20240301002", "患者乙", "术中快速冰冻", "肺结节术中快速冰冻诊断：肺腺癌，需扩大切除范围", "待报告");
        createCriticalValue("P20240301003", "患者丙", "免疫组化", "胃癌标本 HER2 免疫组化：3+（阳性），建议靶向治疗", "已报告");
        createCriticalValue("P20240301004", "患者丁", "细胞学", "甲状腺细针穿刺细胞学：Bethesda VI 类，明确恶性", "已确认");
        createCriticalValue("P20240301005", "患者戊", "术中快速冰冻", "卵巢肿瘤术中快速冰冻诊断：交界性浆液性肿瘤，需术中会诊", "待报告");
    }

    private void createCriticalValue(String pathologyNo, String patientName, String cvType, String description, String status) {
        CriticalValue cv = new CriticalValue();
        cv.setPathologyNo(pathologyNo);
        cv.setPatientName(patientName);
        cv.setCvType(cvType);
        cv.setCvDescription(description);
        cv.setStatus(status);
        cv.setDiscoveryTime(LocalDateTime.now().minusHours((long) (Math.random() * 48)));
        if ("已报告".equals(status)) {
            cv.setReportTime(LocalDateTime.now().minusHours((long) (Math.random() * 24)));
            cv.setRecipientName("值班医生");
            cv.setReportMethod("电话");
        }
        if ("已确认".equals(status)) {
            cv.setReportTime(LocalDateTime.now().minusHours((long) (Math.random() * 24)));
            cv.setRecipientName("主治医师");
            cv.setReportMethod("系统");
        }
        criticalValueRepository.save(cv);
    }

    @GetMapping("/critical-values")
    public Result<PageResult<CriticalValue>> getCriticalValues(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<CriticalValue> all = criticalValueRepository.findAll();
        List<CriticalValue> filtered = all;
        if (keyword != null && !keyword.isEmpty()) {
            filtered = all.stream()
                .filter(c -> c.getPatientName() != null && c.getPatientName().contains(keyword))
                .collect(Collectors.toList());
        }
        if (status != null && !status.isEmpty()) {
            filtered = filtered.stream()
                .filter(c -> status.equals(c.getStatus()))
                .collect(Collectors.toList());
        }
        long total = filtered.size();
        int start = (page - 1) * size;
        int end = Math.min(start + size, (int) total);
        List<CriticalValue> pageData = start < total ? filtered.subList(start, end) : List.of();
        return Result.success(new PageResult<>(pageData, total, page, size));
    }

    @GetMapping("/critical-values/statistics")
    public Result<Map<String, Object>> getCriticalValueStatistics() {
        List<CriticalValue> all = criticalValueRepository.findAll();
        Map<String, Object> data = new HashMap<>();
        data.put("total", all.size());
        data.put("pending", all.stream().filter(c -> "待报告".equals(c.getStatus())).count());
        data.put("reported", all.stream().filter(c -> "已报告".equals(c.getStatus())).count());
        data.put("confirmed", all.stream().filter(c -> "已确认".equals(c.getStatus())).count());
        return Result.success(data);
    }

    @PostMapping("/critical-values")
    public Result<CriticalValue> createCriticalValue(@RequestBody CriticalValue data) {
        data.setStatus("待报告");
        return Result.success(criticalValueRepository.save(data));
    }

    @PutMapping("/critical-values/{id}/report")
    public Result<CriticalValue> reportCriticalValue(@PathVariable Long id, @RequestBody Map<String, String> data) {
        CriticalValue cv = criticalValueRepository.findById(id).orElseThrow();
        cv.setStatus("已报告");
        cv.setReportTime(LocalDateTime.now());
        cv.setRecipientName(data.get("recipientName"));
        cv.setReportMethod(data.get("reportMethod"));
        return Result.success(criticalValueRepository.save(cv));
    }

    @PutMapping("/critical-values/{id}/confirm")
    public Result<CriticalValue> confirmCriticalValue(@PathVariable Long id) {
        CriticalValue cv = criticalValueRepository.findById(id).orElseThrow();
        cv.setStatus("已确认");
        return Result.success(criticalValueRepository.save(cv));
    }

    @DeleteMapping("/critical-values/{id}")
    public Result<Void> deleteCriticalValue(@PathVariable Long id) {
        criticalValueRepository.deleteById(id);
        return Result.success(null);
    }

    // ====== Catch-all fallback：未映射的 /api/internal/* 路径返回 404 ======
    // 注意：不再静默返回空数据，避免前端显示虚假成功

    // ====== 法人主体管理 ======

    @GetMapping("/legal-entities")
    public Result<PageResult<LegalEntity>> getLegalEntities(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type) {
        List<LegalEntity> all = legalEntityRepository.findAll();
        List<LegalEntity> filtered = all;
        if (keyword != null && !keyword.isEmpty()) {
            String kw = keyword.toLowerCase();
            filtered = all.stream()
                .filter(e -> (e.getName() != null && e.getName().toLowerCase().contains(kw))
                          || (e.getCode() != null && e.getCode().toLowerCase().contains(kw)))
                .collect(Collectors.toList());
        }
        if (status != null && !status.isEmpty()) {
            filtered = filtered.stream()
                .filter(e -> status.equals(e.getStatus()))
                .collect(Collectors.toList());
        }
        if (type != null && !type.isEmpty()) {
            filtered = filtered.stream()
                .filter(e -> type.equals(e.getType()))
                .collect(Collectors.toList());
        }
        int total = filtered.size();
        int start = (page - 1) * size;
        int end = Math.min(start + size, total);
        List<LegalEntity> pageData = start < total ? filtered.subList(start, end) : List.of();
        return Result.success(new PageResult<>(pageData, (long) total, page, size));
    }

    @GetMapping("/legal-entities/statistics")
    public Result<Map<String, Object>> getLegalEntityStatistics() {
        List<LegalEntity> all = legalEntityRepository.findAll();
        Map<String, Object> data = new HashMap<>();
        data.put("total", all.size());
        data.put("active", all.stream().filter(e -> "正常".equals(e.getStatus())).count());
        data.put("inactive", all.stream().filter(e -> !"正常".equals(e.getStatus())).count());
        return Result.success(data);
    }

    @PostMapping("/legal-entities")
    public Result<LegalEntity> createLegalEntity(@RequestBody LegalEntity data) {
        return Result.success(legalEntityRepository.save(data));
    }

    @GetMapping("/legal-entities/{id}")
    public Result<LegalEntity> getLegalEntity(@PathVariable Long id) {
        return Result.success(legalEntityRepository.findById(id).orElse(null));
    }

    // ====== Catch-all fallback：未映射的 /api/internal/* 路径返回 404 ======
    // 注意：不再静默返回空数据，避免前端显示虚假成功

    @RequestMapping("/**")
    public Result<Object> fallback(HttpServletRequest request) {
        String path = request.getRequestURI();
        return Result.error(404, "接口不存在: " + path);
    }
}
