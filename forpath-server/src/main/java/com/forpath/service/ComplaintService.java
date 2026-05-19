package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.Complaint;
import java.util.List;

public interface ComplaintService {
    Complaint create(Complaint entity);
    Complaint update(Long id, Complaint entity);
    void delete(Long id);
    Complaint getById(Long id);
    PageResult<Complaint> getPage(int pageNum, int pageSize, String keyword);
    List<Complaint> getAll();
}
