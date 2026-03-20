package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.Personnel;

import java.util.List;

public interface PersonnelService {
    Personnel create(Personnel personnel);
    Personnel update(Long id, Personnel personnel);
    void delete(Long id);
    Personnel getById(Long id);
    PageResult<Personnel> getPage(int pageNum, int pageSize, String keyword);
    List<Personnel> getAll();
}
