package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.InternalAudit;
import java.util.List;

public interface InternalAuditService {
    InternalAudit create(InternalAudit entity);
    InternalAudit update(Long id, InternalAudit entity);
    void delete(Long id);
    InternalAudit getById(Long id);
    PageResult<InternalAudit> getPage(int pageNum, int pageSize, String keyword);
    List<InternalAudit> getAll();
}
