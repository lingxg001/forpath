package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.HashSet;
import java.util.Set;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "sys_permission")
public class Permission extends BaseEntity {
    
    @Column(unique = true, nullable = false, length = 100)
    private String permissionCode;
    
    @Column(nullable = false, length = 50)
    private String permissionName;
    
    @Column(length = 255)
    private String description;
    
    @Column(length = 50)
    private String resourceType; // MENU, BUTTON, API
    
    @Column(length = 255)
    private String resourceUrl;
    
    @Column(length = 50)
    private String httpMethod; // GET, POST, PUT, DELETE
    
    @ManyToMany(mappedBy = "permissions")
    private Set<Role> roles = new HashSet<>();
}
