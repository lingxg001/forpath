package com.forpath.repository;

import com.forpath.entity.ManagementReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface ManagementReviewRepository extends JpaRepository<ManagementReview, Long>, JpaSpecificationExecutor<ManagementReview> {
}
