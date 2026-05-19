package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 纠正措施
 * CNAS-CL02:2022 Clause 4.10
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "corrective_action", indexes = {
    @Index(name = "idx_ca_status", columnList = "status"),
    @Index(name = "idx_ca_nc_id", columnList = "nonconformityId")
})
public class CorrectiveAction extends BaseEntity {

    @Column(nullable = false)
    private Long nonconformityId;

    @Column(nullable = false, length = 1000)
    private String actionDescription;

    @Column(length = 50)
    private String responsiblePerson;

    private LocalDate deadline;

    @Column(length = 20)
    private String status;

    private LocalDate completionDate;

    @Column(length = 1000)
    private String verificationResult;

    @Column(length = 50)
    private String verifier;
}
