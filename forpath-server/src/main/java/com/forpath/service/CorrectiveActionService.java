package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.CorrectiveAction;
import java.util.List;

public interface CorrectiveActionService {
    CorrectiveAction create(CorrectiveAction entity);
    CorrectiveAction update(Long id, CorrectiveAction entity);
    void delete(Long id);
    CorrectiveAction getById(Long id);
    PageResult<CorrectiveAction> getPage(int pageNum, int pageSize, String keyword);
    List<CorrectiveAction> getAll();
}
