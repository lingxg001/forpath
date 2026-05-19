package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 投诉
 * CNAS-CL02:2022 Clause 4.6
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "complaint", indexes = {
    @Index(name = "idx_complaint_status", columnList = "status"),
    @Index(name = "idx_complaint_category", columnList = "category")
})
public class Complaint extends BaseEntity {

    @Column(unique = true, length = 50)
    private String code;

    @Column(length = 100)
    private String complainant;

    @Column(length = 100)
    private String contactInfo;

    private LocalDate complaintDate;

    @Column(length = 50)
    private String category;

    @Column(length = 1000)
    private String description;

    @Column(length = 20)
    private String severity;

    @Column(length = 20)
    private String status;

    @Column(length = 50)
    private String handler;

    @Column(length = 1000)
    private String handlingResult;

    private LocalDate replyDate;
}
