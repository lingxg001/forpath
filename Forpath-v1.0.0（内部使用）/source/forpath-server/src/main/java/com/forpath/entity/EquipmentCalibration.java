package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "equipment_calibration")
public class EquipmentCalibration extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;
    
    @Column(nullable = false, length = 50)
    private String calibrationType;  // CALIBRATION-校准, VERIFICATION-验证
    
    @Column(nullable = false)
    private LocalDate calibrationDate;  // 校准日期
    
    @Column(nullable = false)
    private LocalDate nextCalibrationDate;  // 下次校准日期
    
    @Column(length = 20)
    private String result;  // PASS-合格, FAIL-不合格
    
    @Column(length = 100)
    private String certificateNo;  // 证书编号
    
    @Column(length = 100)
    private String calibrationOrg;  // 校准机构
    
    @Column(length = 500)
    private String remarks;  // 备注
}
