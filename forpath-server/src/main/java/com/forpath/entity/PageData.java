package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 通用页面数据存储
 * 为静态页面提供动态数据持久化
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "page_data")
public class PageData extends BaseEntity {

    @Column(unique = true, nullable = false, length = 50)
    private String pageKey;

    @Column(length = 100)
    private String pageName;

    @Column(columnDefinition = "TEXT")
    private String jsonData;
}
