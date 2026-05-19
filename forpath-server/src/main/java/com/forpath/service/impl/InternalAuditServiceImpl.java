package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.InternalAudit;
import com.forpath.repository.InternalAuditRepository;
import com.forpath.service.InternalAuditService;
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
public class InternalAuditServiceImpl implements InternalAuditService {

    private final InternalAuditRepository repository;

    @Override
    @Transactional
    public InternalAudit create(InternalAudit entity) {
        return repository.save(entity);
    }

    @Override
    @Transactional
    public InternalAudit update(Long id, InternalAudit entity) {
        InternalAudit existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
        existing.setCode(entity.getCode());
        existing.setAuditYear(entity.getAuditYear());
        existing.setAuditMonth(entity.getAuditMonth());
        existing.setScope(entity.getScope());
        existing.setAuditor(entity.getAuditor());
        existing.setAuditee(entity.getAuditee());
        existing.setStatus(entity.getStatus());
        existing.setFindings(entity.getFindings());
        existing.setConclusion(entity.getConclusion());
        existing.setReportDate(entity.getReportDate());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public InternalAudit getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
    }

    @Override
    public PageResult<InternalAudit> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<InternalAudit> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(root.get("scope"), "%" + keyword + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<InternalAudit> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public List<InternalAudit> getAll() {
        return repository.findAll();
    }
}
