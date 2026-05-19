package com.forpath.service.impl;

import com.forpath.dto.PageResult;
import com.forpath.entity.Complaint;
import com.forpath.repository.ComplaintRepository;
import com.forpath.service.ComplaintService;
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
public class ComplaintServiceImpl implements ComplaintService {

    private final ComplaintRepository repository;

    @Override
    @Transactional
    public Complaint create(Complaint entity) {
        return repository.save(entity);
    }

    @Override
    @Transactional
    public Complaint update(Long id, Complaint entity) {
        Complaint existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
        existing.setCode(entity.getCode());
        existing.setComplainant(entity.getComplainant());
        existing.setContactInfo(entity.getContactInfo());
        existing.setComplaintDate(entity.getComplaintDate());
        existing.setCategory(entity.getCategory());
        existing.setDescription(entity.getDescription());
        existing.setSeverity(entity.getSeverity());
        existing.setStatus(entity.getStatus());
        existing.setHandler(entity.getHandler());
        existing.setHandlingResult(entity.getHandlingResult());
        existing.setReplyDate(entity.getReplyDate());
        return repository.save(existing);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public Complaint getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("记录不存在: " + id));
    }

    @Override
    public PageResult<Complaint> getPage(int pageNum, int pageSize, String keyword) {
        PageRequest pageRequest = PageRequest.of(pageNum - 1, pageSize);
        Specification<Complaint> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(root.get("description"), "%" + keyword + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<Complaint> page = repository.findAll(spec, pageRequest);
        return PageResult.of(page.getContent(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public List<Complaint> getAll() {
        return repository.findAll();
    }
}
