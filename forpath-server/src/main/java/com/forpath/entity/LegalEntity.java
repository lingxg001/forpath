package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 法人主体
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "legal_entity", indexes = {
    @Index(name = "idx_legal_entity_status", columnList = "status"),
    @Index(name = "idx_legal_entity_type", columnList = "type")
})
public class LegalEntity extends BaseEntity {

    @Column(unique = true, length = 50)
    private String code;

    @Column(length = 100)
    private String name;

    @Column(length = 50)
    private String type;

    @Column(length = 50)
    private String creditCode;

    @Column(length = 50)
    private String legalRepresentative;

    private BigDecimal registeredCapital;

    private LocalDate establishmentDate;

    @Column(length = 2000)
    private String businessScope;

    @Column(length = 500)
    private String address;

    @Column(length = 50)
    private String contactPhone;

    @Column(length = 100)
    private String contactEmail;

    @Column(length = 20)
    private String status;

    @Column(length = 2000)
    private String remarks;
}
