package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.TrainingRecord;
import java.util.List;

public interface TrainingRecordService {
    TrainingRecord create(TrainingRecord entity);
    TrainingRecord update(Long id, TrainingRecord entity);
    void delete(Long id);
    TrainingRecord getById(Long id);
    PageResult<TrainingRecord> getPage(int pageNum, int pageSize, String keyword);
    List<TrainingRecord> getAll();
}
