package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 培训记录
 * CNAS-CL02:2022 Clause 5.2
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "training_record", indexes = {
    @Index(name = "idx_tr_status", columnList = "status"),
    @Index(name = "idx_tr_type", columnList = "trainingType")
})
public class TrainingRecord extends BaseEntity {

    @Column(length = 100)
    private String traineeName;

    @Column(nullable = false, length = 200)
    private String trainingItem;

    @Column(length = 50)
    private String trainingType;

    @Column(length = 100)
    private String trainer;

    private LocalDate trainingDate;

    private Integer duration;

    @Column(length = 100)
    private String location;

    @Column(length = 100)
    private String assessmentMethod;

    private Integer score;

    @Column(length = 20)
    private String result;

    @Column(length = 100)
    private String certificateNo;

    private LocalDate expiryDate;

    @Column(length = 20)
    private String status;
}
