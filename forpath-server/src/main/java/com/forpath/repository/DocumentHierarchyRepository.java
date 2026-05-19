package com.forpath.repository;

import com.forpath.entity.DocumentHierarchy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentHierarchyRepository extends JpaRepository<DocumentHierarchy, Long>, JpaSpecificationExecutor<DocumentHierarchy> {

    List<DocumentHierarchy> findByParentIdOrderBySortOrderAsc(Long parentId);

    List<DocumentHierarchy> findAllByOrderBySortOrderAsc();

    long countByDocumentLevel(String documentLevel);

    long countByStatus(String status);
}
