package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.TrainingRecord;
import com.forpath.repository.TrainingRecordRepository;
import com.forpath.service.TrainingRecordService;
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
public class TrainingRecordServiceImpl implements TrainingRecordService {

    private final TrainingRecordRepository repository;

    @Override
    @Transactional
    public TrainingRecord create(TrainingRecord entity) {
        return repository.save(entity);
    }

    @Override
    @Transactional
    public TrainingRecord update(Long id, TrainingRecord entity) {
        TrainingRecord existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
        existing.setTraineeName(entity.getTraineeName());
        existing.setTrainingItem(entity.getTrainingItem());
        existing.setTrainingType(entity.getTrainingType());
        existing.setTrainer(entity.getTrainer());
        existing.setTrainingDate(entity.getTrainingDate());
        existing.setDuration(entity.getDuration());
        existing.setLocation(entity.getLocation());
        existing.setAssessmentMethod(entity.getAssessmentMethod());
        existing.setScore(entity.getScore());
        existing.setResult(entity.getResult());
        existing.setCertificateNo(entity.getCertificateNo());
        existing.setExpiryDate(entity.getExpiryDate());
        existing.setStatus(entity.getStatus());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public TrainingRecord getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
    }

    @Override
    public PageResult<TrainingRecord> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<TrainingRecord> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(root.get("trainingItem"), "%" + keyword + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<TrainingRecord> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public List<TrainingRecord> getAll() {
        return repository.findAll();
    }
}
