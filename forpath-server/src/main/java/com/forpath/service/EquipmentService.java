package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.Equipment;
import com.forpath.enums.EquipmentStatus;

import java.time.LocalDate;
import java.util.List;

public interface EquipmentService {
    Equipment create(Equipment equipment);
    Equipment update(Long id, Equipment equipment);
    void delete(Long id);
    Equipment getById(Long id);
    PageResult<Equipment> getPage(int pageNum, int pageSize, String keyword, EquipmentStatus status);
    List<Equipment> getAll();
    List<Equipment> getCalibrationAlert(LocalDate date);
    List<Equipment> getMaintenanceAlert(LocalDate date);
}
