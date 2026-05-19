package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.ManagementReview;
import java.util.List;

public interface ManagementReviewService {
    ManagementReview create(ManagementReview entity);
    ManagementReview update(Long id, ManagementReview entity);
    void delete(Long id);
    ManagementReview getById(Long id);
    PageResult<ManagementReview> getPage(int pageNum, int pageSize, String keyword);
    List<ManagementReview> getAll();
}
