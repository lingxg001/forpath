package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.Personnel;
import com.forpath.repository.PersonnelRepository;
import com.forpath.service.PersonnelService;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PersonnelServiceImpl implements PersonnelService {

    private final PersonnelRepository personnelRepository;

    @Override
    @Transactional
    public Personnel create(Personnel personnel) {
        return personnelRepository.save(personnel);
    }

    @Override
    @Transactional
    public Personnel update(Long id, Personnel personnel) {
        Personnel exist = getById(id);
        if (personnel.getName() != null) exist.setName(personnel.getName());
        if (personnel.getEmployeeNo() != null) exist.setEmployeeNo(personnel.getEmployeeNo());
        if (personnel.getDepartment() != null) exist.setDepartment(personnel.getDepartment());
        if (personnel.getPosition() != null) exist.setPosition(personnel.getPosition());
        if (personnel.getPhone() != null) exist.setPhone(personnel.getPhone());
        if (personnel.getEmail() != null) exist.setEmail(personnel.getEmail());
        if (personnel.getGender() != null) exist.setGender(personnel.getGender());
        if (personnel.getBirthDate() != null) exist.setBirthDate(personnel.getBirthDate());
        if (personnel.getIdCard() != null) exist.setIdCard(personnel.getIdCard());
        if (personnel.getJobTitle() != null) exist.setJobTitle(personnel.getJobTitle());
        if (personnel.getEntryDate() != null) exist.setEntryDate(personnel.getEntryDate());
        if (personnel.getEducation() != null) exist.setEducation(personnel.getEducation());
        if (personnel.getWorkExperience() != null) exist.setWorkExperience(personnel.getWorkExperience());
        if (personnel.getAvatar() != null) exist.setAvatar(personnel.getAvatar());
        return personnelRepository.save(exist);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        personnelRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public Personnel getById(Long id) {
        return personnelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("人员不存在"));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResult<Personnel> getPage(int pageNum, int pageSize, String keyword) {
        Specification<Personnel> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.or(
                    cb.like(root.get("name"), "%" + keyword + "%"),
                    cb.like(root.get("employeeNo"), "%" + keyword + "%"),
                    cb.like(root.get("department"), "%" + keyword + "%")
                ));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        Page<Personnel> page = personnelRepository.findAll(spec, 
                PageRequest.of(pageNum - 1, pageSize));
        
        return new PageResult<>(page.getContent(), page.getTotalElements(), 
                pageNum, pageSize);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Personnel> getAll() {
        // 注：此方法适用于数据量较小的场景（如 < 1000 条）
        // 若人员数量持续增长，建议前端改用 getPage 分页查询
        return personnelRepository.findAll();
    }
}
