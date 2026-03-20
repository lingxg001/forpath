package com.forpath.repository;

import com.forpath.entity.Equipment;
import com.forpath.enums.EquipmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, Long>, JpaSpecificationExecutor<Equipment> {
    List<Equipment> findByStatus(EquipmentStatus status);
    List<Equipment> findByNextCalibrationDateBefore(LocalDate date);
    List<Equipment> findByNextMaintenanceDateBefore(LocalDate date);
}
