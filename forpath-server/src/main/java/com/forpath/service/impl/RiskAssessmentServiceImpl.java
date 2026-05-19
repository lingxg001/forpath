package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.RiskAssessment;
import com.forpath.repository.RiskAssessmentRepository;
import com.forpath.service.RiskAssessmentService;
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
public class RiskAssessmentServiceImpl implements RiskAssessmentService {

    private final RiskAssessmentRepository repository;

    @Override
    @Transactional
    public RiskAssessment create(RiskAssessment entity) {
        return repository.save(entity);
    }

    @Override
    @Transactional
    public RiskAssessment update(Long id, RiskAssessment entity) {
        RiskAssessment existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
        existing.setCode(entity.getCode());
        existing.setRiskName(entity.getRiskName());
        existing.setRiskCategory(entity.getRiskCategory());
        existing.setDescription(entity.getDescription());
        existing.setProbability(entity.getProbability());
        existing.setImpact(entity.getImpact());
        existing.setRiskLevel(entity.getRiskLevel());
        existing.setMitigationMeasures(entity.getMitigationMeasures());
        existing.setResponsiblePerson(entity.getResponsiblePerson());
        existing.setTargetDate(entity.getTargetDate());
        existing.setStatus(entity.getStatus());
        existing.setResidualRisk(entity.getResidualRisk());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public RiskAssessment getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
    }

    @Override
    public PageResult<RiskAssessment> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<RiskAssessment> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(root.get("riskName"), "%" + keyword + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<RiskAssessment> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public List<RiskAssessment> getAll() {
        return repository.findAll();
    }
}
