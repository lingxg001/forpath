package com.forpath.entity;

import com.forpath.enums.PersonnelStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "personnel")
public class Personnel extends BaseEntity {
    
    @Column(unique = true, nullable = false, length = 50)
    private String employeeNo;  // 员工编号
    
    @Column(nullable = false, length = 50)
    private String name;  // 姓名
    
    @Column(length = 20)
    private String gender;  // 性别
    
    private LocalDate birthDate;  // 出生日期
    
    @Column(length = 20)
    private String idCard;  // 身份证号
    
    @Column(length = 100)
    private String email;  // 邮箱
    
    @Column(length = 20)
    private String phone;  // 电话
    
    @Column(length = 100)
    private String department;  // 科室
    
    @Column(length = 50)
    private String position;  // 岗位
    
    @Column(length = 50)
    private String jobTitle;  // 职称
    
    private LocalDate entryDate;  // 入职日期
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private PersonnelStatus status = PersonnelStatus.ACTIVE;
    
    @Column(length = 500)
    private String education;  // 教育背景
    
    @Column(length = 500)
    private String workExperience;  // 工作经历
    
    @Column(length = 255)
    private String avatar;  // 照片
    
    @OneToMany(mappedBy = "personnel", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<PersonnelQualification> qualifications = new ArrayList<>();
}
