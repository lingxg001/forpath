package com.forpath.repository;

import com.forpath.entity.PersonnelQualification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PersonnelQualificationRepository extends JpaRepository<PersonnelQualification, Long> {
    List<PersonnelQualification> findByPersonnelId(Long personnelId);
}
