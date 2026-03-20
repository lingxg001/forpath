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
        personnel.setId(id);
        return personnelRepository.save(personnel);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        personnelRepository.deleteById(id);
    }

    @Override
    public Personnel getById(Long id) {
        return personnelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("人员不存在"));
    }

    @Override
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
    public List<Personnel> getAll() {
        return personnelRepository.findAll();
    }
}
