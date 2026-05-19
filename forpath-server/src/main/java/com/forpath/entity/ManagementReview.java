package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 管理评审
 * CNAS-CL02:2022 Clause 4.15
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "management_review", indexes = {
    @Index(name = "idx_mr_status", columnList = "status"),
    @Index(name = "idx_mr_year", columnList = "reviewYear")
})
public class ManagementReview extends BaseEntity {

    @Column(unique = true, length = 50)
    private String code;

    private Integer reviewYear;

    private LocalDate reviewDate;

    @Column(length = 500)
    private String participants;

    @Column(length = 100)
    private String chairperson;

    @Column(length = 2000)
    private String inputs;

    @Column(length = 2000)
    private String decisions;

    @Column(length = 2000)
    private String actionItems;

    @Column(length = 20)
    private String status;

    private LocalDate nextReviewDate;
}
