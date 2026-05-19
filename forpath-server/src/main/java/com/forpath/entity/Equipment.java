package com.forpath.entity;

import com.forpath.enums.EquipmentStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "equipment", indexes = {
    @Index(name = "idx_equipment_code", columnList = "equipmentCode"),
    @Index(name = "idx_equipment_status", columnList = "status")
})
public class Equipment extends BaseEntity {
    
    @Column(unique = true, nullable = false, length = 50)
    private String equipmentCode;  // 设备编号
    
    @Column(nullable = false, length = 100)
    private String name;  // 设备名称
    
    @Column(length = 100)
    private String model;  // 型号
    
    @Column(length = 100)
    private String manufacturer;  // 生产厂家
    
    @Column(length = 100)
    private String serialNumber;  // 序列号
    
    private LocalDate purchaseDate;  // 购置日期
    
    private LocalDate warrantyExpiryDate;  // 保修到期日
    
    private BigDecimal price;  // 价格
    
    @Column(length = 50)
    private String location;  // 存放位置
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private EquipmentStatus status = EquipmentStatus.IN_USE;
    
    @Column(length = 500)
    private String description;  // 设备描述
    
    private LocalDate nextCalibrationDate;  // 下次校准日期
    
    private LocalDate nextMaintenanceDate;  // 下次维护日期
    
    @Column(length = 50)
    private String responsiblePerson;  // 负责人
    
    @OneToMany(mappedBy = "equipment", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<EquipmentCalibration> calibrations = new ArrayList<>();
    
    @OneToMany(mappedBy = "equipment", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<EquipmentMaintenance> maintenances = new ArrayList<>();
}
