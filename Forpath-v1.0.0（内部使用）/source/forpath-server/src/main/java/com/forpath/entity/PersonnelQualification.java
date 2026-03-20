package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "personnel_qualification")
public class PersonnelQualification extends BaseEntity {
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "personnel_id", nullable = false)
    private Personnel personnel;
    
    @Column(nullable = false, length = 100)
    private String qualificationName;  // 资质名称
    
    @Column(length = 50)
    private String qualificationType;  // 资质类型
    
    @Column(length = 100)
    private String certificateNo;  // 证书编号
    
    @Column(length = 100)
    private String issuingAuthority;  // 发证机构
    
    private LocalDate issueDate;  // 发证日期
    
    private LocalDate expiryDate;  // 有效期至
    
    @Column(length = 255)
    private String certificateFile;  // 证书文件路径
    
    @Column(length = 500)
    private String remarks;  // 备注
}
