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
        equipment.setId(id);
        return equipmentRepository.save(equipment);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        equipmentRepository.deleteById(id);
    }

    @Override
    public Equipment getById(Long id) {
        return equipmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("设备不存在"));
    }

    @Override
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
    public List<Equipment> getAll() {
        return equipmentRepository.findAll();
    }

    @Override
    public List<Equipment> getCalibrationAlert(LocalDate date) {
        return equipmentRepository.findByNextCalibrationDateBefore(date);
    }

    @Override
    public List<Equipment> getMaintenanceAlert(LocalDate date) {
        return equipmentRepository.findByNextMaintenanceDateBefore(date);
    }
}
