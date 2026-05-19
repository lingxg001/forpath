package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.Nonconformity;
import com.forpath.repository.NonconformityRepository;
import com.forpath.service.NonconformityService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NonconformityServiceImpl implements NonconformityService {

    private final NonconformityRepository repository;

    @Override
    @Transactional
    public Nonconformity create(Nonconformity entity) {
        return repository.save(entity);
    }

    @Override
    @Transactional
    public Nonconformity update(Long id, Nonconformity entity) {
        Nonconformity existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
        existing.setCode(entity.getCode());
        existing.setTitle(entity.getTitle());
        existing.setDescription(entity.getDescription());
        existing.setSource(entity.getSource());
        existing.setResponsiblePerson(entity.getResponsiblePerson());
        existing.setOccurrenceDate(entity.getOccurrenceDate());
        existing.setSeverity(entity.getSeverity());
        existing.setStatus(entity.getStatus());
        existing.setRootCause(entity.getRootCause());
        existing.setCorrectiveAction(entity.getCorrectiveAction());
        existing.setPreventiveAction(entity.getPreventiveAction());
        existing.setCloseDate(entity.getCloseDate());
        existing.setVerifier(entity.getVerifier());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public Nonconformity getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
    }

    @Override
    public PageResult<Nonconformity> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<Nonconformity> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(root.get("title"), "%" + keyword + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<Nonconformity> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public List<Nonconformity> getAll() {
        return repository.findAll();
    }
}
