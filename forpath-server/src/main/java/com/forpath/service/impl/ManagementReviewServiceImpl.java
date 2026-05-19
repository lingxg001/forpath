package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.ManagementReview;
import com.forpath.repository.ManagementReviewRepository;
import com.forpath.service.ManagementReviewService;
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
public class ManagementReviewServiceImpl implements ManagementReviewService {

    private final ManagementReviewRepository repository;

    @Override
    @Transactional
    public ManagementReview create(ManagementReview entity) {
        return repository.save(entity);
    }

    @Override
    @Transactional
    public ManagementReview update(Long id, ManagementReview entity) {
        ManagementReview existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
        existing.setCode(entity.getCode());
        existing.setReviewYear(entity.getReviewYear());
        existing.setReviewDate(entity.getReviewDate());
        existing.setParticipants(entity.getParticipants());
        existing.setChairperson(entity.getChairperson());
        existing.setInputs(entity.getInputs());
        existing.setDecisions(entity.getDecisions());
        existing.setActionItems(entity.getActionItems());
        existing.setStatus(entity.getStatus());
        existing.setNextReviewDate(entity.getNextReviewDate());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public ManagementReview getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
    }

    @Override
    public PageResult<ManagementReview> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<ManagementReview> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(root.get("inputs"), "%" + keyword + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<ManagementReview> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public List<ManagementReview> getAll() {
        return repository.findAll();
    }
}
