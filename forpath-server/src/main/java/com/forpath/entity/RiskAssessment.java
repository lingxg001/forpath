package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 风险评估
 * CNAS-CL02:2022 Clause 4.13
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "risk_assessment", indexes = {
    @Index(name = "idx_ra_status", columnList = "status"),
    @Index(name = "idx_ra_category", columnList = "riskCategory")
})
public class RiskAssessment extends BaseEntity {

    @Column(unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 200)
    private String riskName;

    @Column(length = 50)
    private String riskCategory;

    @Column(length = 1000)
    private String description;

    @Column(length = 20)
    private String probability;

    @Column(length = 20)
    private String impact;

    @Column(length = 20)
    private String riskLevel;

    @Column(length = 1000)
    private String mitigationMeasures;

    @Column(length = 50)
    private String responsiblePerson;

    private LocalDate targetDate;

    @Column(length = 20)
    private String status;

    @Column(length = 1000)
    private String residualRisk;
}
