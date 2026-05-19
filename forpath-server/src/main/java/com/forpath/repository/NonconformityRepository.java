package com.forpath.repository;

import com.forpath.entity.Nonconformity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface NonconformityRepository extends JpaRepository<Nonconformity, Long>, JpaSpecificationExecutor<Nonconformity> {
}
