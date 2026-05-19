package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 危急值管理
 * CNAS-CL02:2022 Clause 4.6
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "critical_value")
public class CriticalValue extends BaseEntity {

    @Column(length = 50)
    private String pathologyNo;

    @Column(length = 100)
    private String patientName;

    @Column(length = 50)
    private String cvType;

    private LocalDateTime discoveryTime;

    private LocalDateTime reportTime;

    @Column(length = 100)
    private String recipientName;

    @Column(length = 20)
    private String status;

    @Column(length = 1000)
    private String cvDescription;

    @Column(length = 50)
    private String reportMethod;

    @Column(length = 1000)
    private String remarks;
}
