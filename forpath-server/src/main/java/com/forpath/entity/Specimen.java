package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 标本实体类
 * 管理病理标本的接收、处理和追踪
 */
@Data
@Entity
@EqualsAndHashCode(callSuper = true)
@Table(name = "specimens", indexes = {
    @Index(name = "idx_specimen_no", columnList = "specimenNo")
})
public class Specimen extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 标本编号
     */
    @Column(name = "specimen_no", nullable = false, unique = true, length = 50)
    private String specimenNo;

    /**
     * 患者姓名
     */
    @Column(name = "patient_name", nullable = false, length = 100)
    private String patientName;

    /**
     * 病历号
     */
    @Column(name = "patient_id", length = 50)
    private String patientId;

    /**
     * 性别
     */
    @Column(length = 10)
    private String gender;

    /**
     * 年龄
     */
    private Integer age;

    /**
     * 标本名称
     */
    @Column(name = "specimen_name", nullable = false, length = 200)
    private String specimenName;

    /**
     * 标本类型：组织/细胞/快速冰冻/外院会诊
     */
    @Column(nullable = false, length = 50)
    private String type;

    /**
     * 送检科室
     */
    @Column(nullable = false, length = 100)
    private String department;

    /**
     * 送检医生
     */
    @Column(length = 100)
    private String doctor;

    /**
     * 取材部位
     */
    @Column(length = 200)
    private String site;

    /**
     * 取材医生
     */
    @Column(length = 100)
    private String collector;

    /**
     * 标本描述
     */
    @Column(length = 1000)
    private String description;

    /**
     * 临床诊断
     */
    @Column(name = "clinical_diagnosis", length = 500)
    private String clinicalDiagnosis;

    /**
     * 接收时间
     */
    @Column(name = "receive_time")
    private LocalDateTime receiveTime;

    /**
     * 是否已固定
     */
    @Column(name = "is_fixed")
    private Boolean fixed = false;

    /**
     * 固定时间
     */
    @Column(name = "fixation_time")
    private LocalDateTime fixationTime;

    /**
     * 固定液类型
     */
    @Column(name = "fixative_type", length = 50)
    private String fixativeType;

    /**
     * 当前状态
     * 待接收/已接收/固定中/包埋中/切片中/已染色/待诊断/诊断中/已完成
     */
    @Column(nullable = false, length = 50)
    private String status = "待接收";

    /**
     * 紧急程度：普通/加急/特急
     */
    @Column(length = 20)
    private String urgency = "普通";

    /**
     * 是否合格
     */
    @Column(name = "is_qualified")
    private Boolean qualified = true;

    /**
     * 不合格原因
     */
    @Column(name = "unqualified_reason", length = 500)
    private String unqualifiedReason;

    /**
     * 切片数量
     */
    @Column(name = "slide_count")
    private Integer slideCount;

    /**
     * 蜡块编号
     */
    @Column(name = "block_no", length = 50)
    private String blockNo;

    /**
     * 病理号
     */
    @Column(name = "pathology_no", length = 50)
    private String pathologyNo;

    /**
     * 取材日期
     */
    @Column(name = "collection_date")
    private LocalDateTime collectionDate;

    /**
     * 备注
     */
    @Column(length = 1000)
    private String remarks;

    /**
     * 接收人
     */
    @Column(name = "receiver", length = 100)
    private String receiver;

    /**
     * 完成时间
     */
    @Column(name = "completion_time")
    private LocalDateTime completionTime;
}
