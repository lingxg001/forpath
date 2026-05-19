package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 不符合工作
 * CNAS-CL02:2022 Clause 4.9
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "nonconformity", indexes = {
    @Index(name = "idx_nc_status", columnList = "status"),
    @Index(name = "idx_nc_source", columnList = "source")
})
public class Nonconformity extends BaseEntity {

    @Column(unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(length = 50)
    private String source;

    @Column(length = 50)
    private String responsiblePerson;

    private LocalDate occurrenceDate;

    @Column(length = 20)
    private String severity;

    @Column(length = 20)
    private String status;

    @Column(length = 1000)
    private String rootCause;

    @Column(length = 1000)
    private String correctiveAction;

    @Column(length = 1000)
    private String preventiveAction;

    private LocalDate closeDate;

    @Column(length = 50)
    private String verifier;
}
