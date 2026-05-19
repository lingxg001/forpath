package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.CorrectiveAction;
import com.forpath.repository.CorrectiveActionRepository;
import com.forpath.service.CorrectiveActionService;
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
public class CorrectiveActionServiceImpl implements CorrectiveActionService {

    private final CorrectiveActionRepository repository;

    @Override
    @Transactional
    public CorrectiveAction create(CorrectiveAction entity) {
        return repository.save(entity);
    }

    @Override
    @Transactional
    public CorrectiveAction update(Long id, CorrectiveAction entity) {
        CorrectiveAction existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
        existing.setNonconformityId(entity.getNonconformityId());
        existing.setActionDescription(entity.getActionDescription());
        existing.setResponsiblePerson(entity.getResponsiblePerson());
        existing.setDeadline(entity.getDeadline());
        existing.setStatus(entity.getStatus());
        existing.setCompletionDate(entity.getCompletionDate());
        existing.setVerificationResult(entity.getVerificationResult());
        existing.setVerifier(entity.getVerifier());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public CorrectiveAction getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
    }

    @Override
    public PageResult<CorrectiveAction> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<CorrectiveAction> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(root.get("actionDescription"), "%" + keyword + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<CorrectiveAction> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public List<CorrectiveAction> getAll() {
        return repository.findAll();
    }
}
