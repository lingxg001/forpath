package com.forpath.config;

import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.RuntimeHintsRegistrar;
import org.springframework.aot.hint.TypeReference;
import org.springframework.aot.hint.MemberCategory;
import com.forpath.entity.*;
import com.forpath.dto.*;

public class NativeRuntimeHints implements RuntimeHintsRegistrar {

    @Override
    public void registerHints(RuntimeHints hints, ClassLoader classLoader) {
        // Register all entity classes for reflection
        registerEntity(hints, User.class);
        registerEntity(hints, Role.class);
        registerEntity(hints, Permission.class);
        registerEntity(hints, Personnel.class);
        registerEntity(hints, PersonnelQualification.class);
        registerEntity(hints, Equipment.class);
        registerEntity(hints, EquipmentCalibration.class);
        registerEntity(hints, EquipmentMaintenance.class);
        registerEntity(hints, Specimen.class);
        registerEntity(hints, QualityMetric.class);
        registerEntity(hints, Feature.class);
        registerEntity(hints, License.class);
        registerEntity(hints, LicenseFeature.class);
        registerEntity(hints, RoleFeature.class);
        registerEntity(hints, BaseEntity.class);
        registerEntity(hints, DocumentHierarchy.class);
        registerEntity(hints, Nonconformity.class);
        registerEntity(hints, CorrectiveAction.class);
        registerEntity(hints, Complaint.class);
        registerEntity(hints, InternalAudit.class);
        registerEntity(hints, ManagementReview.class);
        registerEntity(hints, RiskAssessment.class);
        registerEntity(hints, TrainingRecord.class);
        registerEntity(hints, PageData.class);
        
        // Register DTO classes
        registerDto(hints, LoginRequest.class);
        registerDto(hints, LoginResponse.class);
        registerDto(hints, Result.class);
        registerDto(hints, PageResult.class);
        registerDto(hints, com.forpath.dto.LicenseCheckResult.class);
        registerDto(hints, com.forpath.dto.LicenseFeatureConfigDTO.class);
        
        // Register resources
        hints.resources().registerPattern("application.properties");
        hints.resources().registerPattern("application-*.properties");
        hints.resources().registerPattern("application.yml");
        hints.resources().registerPattern("application-*.yml");
        hints.resources().registerPattern("db/*");
        hints.resources().registerPattern("data.sql");
        hints.resources().registerPattern("schema.sql");
        hints.resources().registerPattern("import.sql");
        hints.resources().registerPattern("*.json");
        hints.resources().registerPattern("*.xml");
        hints.resources().registerPattern("META-INF/*");
        
        // Register proxy interfaces
        hints.proxies().registerJdkProxy(
            TypeReference.of("org.springframework.data.jpa.repository.support.CrudMethodMetadata"),
            TypeReference.of("org.springframework.aop.SpringProxy"),
            TypeReference.of("org.springframework.aop.framework.Advised"),
            TypeReference.of("org.springframework.core.DecoratingProxy")
        );
        
        hints.proxies().registerJdkProxy(
            TypeReference.of("org.springframework.security.core.userdetails.UserDetailsService"),
            TypeReference.of("org.springframework.aop.SpringProxy"),
            TypeReference.of("org.springframework.aop.framework.Advised"),
            TypeReference.of("org.springframework.core.DecoratingProxy")
        );
        
        // Register serialization
        hints.serialization().registerType(TypeReference.of("java.util.Date"));
        hints.serialization().registerType(TypeReference.of("java.sql.Date"));
        hints.serialization().registerType(TypeReference.of("java.time.LocalDate"));
        hints.serialization().registerType(TypeReference.of("java.time.LocalDateTime"));
    }
    
    private void registerEntity(RuntimeHints hints, Class<?> clazz) {
        hints.reflection().registerType(clazz, 
            MemberCategory.DECLARED_FIELDS,
            MemberCategory.INVOKE_DECLARED_METHODS,
            MemberCategory.INVOKE_DECLARED_CONSTRUCTORS
        );
        hints.serialization().registerType(TypeReference.of(clazz));
    }
    
    private void registerDto(RuntimeHints hints, Class<?> clazz) {
        hints.reflection().registerType(clazz,
            MemberCategory.DECLARED_FIELDS,
            MemberCategory.INVOKE_DECLARED_METHODS,
            MemberCategory.INVOKE_DECLARED_CONSTRUCTORS
        );
        hints.serialization().registerType(TypeReference.of(clazz));
    }
}
