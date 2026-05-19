package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.RiskAssessment;
import java.util.List;

public interface RiskAssessmentService {
    RiskAssessment create(RiskAssessment entity);
    RiskAssessment update(Long id, RiskAssessment entity);
    void delete(Long id);
    RiskAssessment getById(Long id);
    PageResult<RiskAssessment> getPage(int pageNum, int pageSize, String keyword);
    List<RiskAssessment> getAll();
}
