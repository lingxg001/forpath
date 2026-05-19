package com.forpath.repository;

import com.forpath.entity.CriticalValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface CriticalValueRepository extends JpaRepository<CriticalValue, Long>, JpaSpecificationExecutor<CriticalValue> {
}
