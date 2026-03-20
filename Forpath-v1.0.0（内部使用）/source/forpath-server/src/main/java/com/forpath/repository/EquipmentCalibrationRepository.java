package com.forpath.repository;

import com.forpath.entity.EquipmentCalibration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EquipmentCalibrationRepository extends JpaRepository<EquipmentCalibration, Long> {
    List<EquipmentCalibration> findByEquipmentId(Long equipmentId);
}
