package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 内部审核
 * CNAS-CL02:2022 Clause 4.14
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "internal_audit", indexes = {
    @Index(name = "idx_ia_status", columnList = "status"),
    @Index(name = "idx_ia_year", columnList = "auditYear")
})
public class InternalAudit extends BaseEntity {

    @Column(unique = true, length = 50)
    private String code;

    private Integer auditYear;

    private Integer auditMonth;

    @Column(length = 500)
    private String scope;

    @Column(length = 100)
    private String auditor;

    @Column(length = 100)
    private String auditee;

    @Column(length = 20)
    private String status;

    @Column(length = 2000)
    private String findings;

    @Column(length = 1000)
    private String conclusion;

    private LocalDate reportDate;
}
