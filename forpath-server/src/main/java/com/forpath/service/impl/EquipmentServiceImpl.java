package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.Equipment;
import com.forpath.enums.EquipmentStatus;
import com.forpath.repository.EquipmentRepository;
import com.forpath.service.EquipmentService;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EquipmentServiceImpl implements EquipmentService {

    private final EquipmentRepository equipmentRepository;

    @Override
    @Transactional
    public Equipment create(Equipment equipment) {
        return equipmentRepository.save(equipment);
    }

    @Override
    @Transactional
    public Equipment update(Long id, Equipment equipment) {
        Equipment exist = getById(id);
        if (equipment.getName() != null) exist.setName(equipment.getName());
        if (equipment.getEquipmentCode() != null) exist.setEquipmentCode(equipment.getEquipmentCode());
        if (equipment.getModel() != null) exist.setModel(equipment.getModel());
        if (equipment.getManufacturer() != null) exist.setManufacturer(equipment.getManufacturer());
        if (equipment.getSerialNumber() != null) exist.setSerialNumber(equipment.getSerialNumber());
        if (equipment.getStatus() != null) exist.setStatus(equipment.getStatus());
        if (equipment.getPurchaseDate() != null) exist.setPurchaseDate(equipment.getPurchaseDate());
        if (equipment.getWarrantyExpiryDate() != null) exist.setWarrantyExpiryDate(equipment.getWarrantyExpiryDate());
        if (equipment.getPrice() != null) exist.setPrice(equipment.getPrice());
        if (equipment.getLocation() != null) exist.setLocation(equipment.getLocation());
        if (equipment.getDescription() != null) exist.setDescription(equipment.getDescription());
        if (equipment.getNextCalibrationDate() != null) exist.setNextCalibrationDate(equipment.getNextCalibrationDate());
        if (equipment.getNextMaintenanceDate() != null) exist.setNextMaintenanceDate(equipment.getNextMaintenanceDate());
        if (equipment.getResponsiblePerson() != null) exist.setResponsiblePerson(equipment.getResponsiblePerson());
        return equipmentRepository.save(exist);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        equipmentRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public Equipment getById(Long id) {
        return equipmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("设备不存在"));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResult<Equipment> getPage(int pageNum, int pageSize, String keyword, EquipmentStatus status) {
        Specification<Equipment> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.or(
                    cb.like(root.get("name"), "%" + keyword + "%"),
                    cb.like(root.get("equipmentCode"), "%" + keyword + "%"),
                    cb.like(root.get("model"), "%" + keyword + "%")
                ));
            }
            
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        Page<Equipment> page = equipmentRepository.findAll(spec, 
                PageRequest.of(pageNum - 1, pageSize));
        
        return new PageResult<>(page.getContent(), page.getTotalElements(), 
                pageNum, pageSize);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Equipment> getAll() {
        // 注：此方法适用于数据量较小的场景（如 < 1000 条）
        // 若设备数量持续增长，建议前端改用 getPage 分页查询
        return equipmentRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Equipment> getCalibrationAlert(LocalDate date) {
        return equipmentRepository.findByNextCalibrationDateBefore(date);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Equipment> getMaintenanceAlert(LocalDate date) {
        return equipmentRepository.findByNextMaintenanceDateBefore(date);
    }
}
