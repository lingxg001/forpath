package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "equipment_maintenance")
public class EquipmentMaintenance extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;
    
    @Column(nullable = false, length = 50)
    private String maintenanceType;  // PREVENTIVE-预防性, CORRECTIVE-纠正性, ROUTINE-日常
    
    @Column(nullable = false)
    private LocalDate maintenanceDate;  // 维护日期
    
    private LocalDate nextMaintenanceDate;  // 下次维护日期
    
    @Column(length = 20)
    private String result;  // NORMAL-正常, ABNORMAL-异常
    
    @Column(length = 500)
    private String content;  // 维护内容
    
    @Column(length = 100)
    private String maintainer;  // 维护人员
    
    private BigDecimal cost;  // 维护费用
    
    @Column(length = 500)
    private String remarks;  // 备注
}
