package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.Specimen;
import com.forpath.repository.SpecimenRepository;
import com.forpath.service.SpecimenService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * 标本服务实现类
 */
@Service
@RequiredArgsConstructor
public class SpecimenServiceImpl implements SpecimenService {

    private final SpecimenRepository specimenRepository;

    @Override
    public PageResult<Specimen> list(String specimenNo, String patientName, String department,
                                     String type, String status, LocalDateTime startDate,
                                     LocalDateTime endDate, Pageable pageable) {
        Page<Specimen> page = specimenRepository.findByConditions(
                specimenNo, patientName, department, type, status, startDate, endDate, pageable);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public Specimen getById(Long id) {
        return specimenRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("标本不存在"));
    }

    @Override
    public Specimen getBySpecimenNo(String specimenNo) {
        return specimenRepository.findBySpecimenNo(specimenNo)
                .orElseThrow(() -> new RuntimeException("标本不存在"));
    }

    @Override
    @Transactional
    public Specimen create(Specimen specimen) {
        if (specimen.getSpecimenNo() == null || specimen.getSpecimenNo().isEmpty()) {
            specimen.setSpecimenNo(generateSpecimenNo());
        }
        if (specimen.getReceiveTime() == null) {
            specimen.setReceiveTime(LocalDateTime.now());
        }
        if (specimen.getStatus() == null) {
            specimen.setStatus("待接收");
        }
        return specimenRepository.save(specimen);
    }

    @Override
    @Transactional
    public Specimen update(Specimen specimen) {
        Specimen existing = getById(specimen.getId());
        // 更新字段
        existing.setPatientName(specimen.getPatientName());
        existing.setPatientId(specimen.getPatientId());
        existing.setSpecimenName(specimen.getSpecimenName());
        existing.setType(specimen.getType());
        existing.setDepartment(specimen.getDepartment());
        existing.setDoctor(specimen.getDoctor());
        existing.setSite(specimen.getSite());
        existing.setCollector(specimen.getCollector());
        existing.setDescription(specimen.getDescription());
        existing.setClinicalDiagnosis(specimen.getClinicalDiagnosis());
        existing.setStatus(specimen.getStatus());
        existing.setFixed(specimen.getFixed());
        existing.setFixationTime(specimen.getFixationTime());
        existing.setFixativeType(specimen.getFixativeType());
        existing.setQualified(specimen.getQualified());
        existing.setRemarks(specimen.getRemarks());
        return specimenRepository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        specimenRepository.deleteById(id);
    }

    @Override
    public Map<String, Object> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        
        stats.put("totalThisMonth", specimenRepository.countByMonth(startOfMonth));
        stats.put("pendingCount", specimenRepository.countPending());
        stats.put("unqualifiedCount", specimenRepository.countByQualifiedFalse());
        
        Double fixationRate = specimenRepository.calculateFixationRate(startOfMonth);
        stats.put("fixationRate", fixationRate != null ? String.format("%.1f%%", fixationRate) : "0.0%");
        
        return stats;
    }

    @Override
    public List<Map<String, Object>> getStatusDistribution() {
        List<Map<String, Object>> result = new ArrayList<>();
        List<Object[]> data = specimenRepository.countByStatus();
        for (Object[] item : data) {
            Map<String, Object> map = new HashMap<>();
            map.put("status", item[0]);
            map.put("count", item[1]);
            result.add(map);
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getTypeDistribution() {
        List<Map<String, Object>> result = new ArrayList<>();
        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        List<Object[]> data = specimenRepository.countByType(startOfMonth);
        for (Object[] item : data) {
            Map<String, Object> map = new HashMap<>();
            map.put("type", item[0]);
            map.put("count", item[1]);
            result.add(map);
        }
        return result;
    }

    @Override
    public String generateSpecimenNo() {
        String datePrefix = "SP" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        // 查询当天最大编号
        String pattern = datePrefix + "%";
        // 简化为时间戳+随机数
        return datePrefix + String.format("%03d", (int)(Math.random() * 1000));
    }

    @Override
    public List<Specimen> getRecentSpecimens(int limit) {
        return specimenRepository.findTop10ByOrderByReceiveTimeDesc();
    }
}
