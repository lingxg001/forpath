package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 文档层级结构
 * 用于管理质量体系的文件层次结构（质量手册、程序文件、作业指导书、记录表单）
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "document_hierarchy", indexes = {
    @Index(name = "idx_parent_id", columnList = "parentId"),
    @Index(name = "idx_level", columnList = "documentLevel"),
    @Index(name = "idx_doc_hierarchy_status", columnList = "status")
})
public class DocumentHierarchy extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 50)
    private String code;

    @Column(nullable = false, length = 20)
    private String documentLevel;

    @Column(length = 50)
    private String type;

    @Column
    private Long parentId;

    @Column
    private Integer sortOrder;

    @Column(length = 500)
    private String description;

    @Column(length = 20)
    private String status;

    @Column(length = 20)
    private String isoClause;

    @Column(length = 100)
    private String isoClauseDesc;

    @Column
    private Boolean isRequired;
}
