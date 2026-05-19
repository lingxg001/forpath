package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.Nonconformity;
import java.util.List;

public interface NonconformityService {
    Nonconformity create(Nonconformity entity);
    Nonconformity update(Long id, Nonconformity entity);
    void delete(Long id);
    Nonconformity getById(Long id);
    PageResult<Nonconformity> getPage(int pageNum, int pageSize, String keyword);
    List<Nonconformity> getAll();
}
