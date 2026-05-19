package com.forpath.repository;

import com.forpath.entity.PageData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PageDataRepository extends JpaRepository<PageData, Long> {
    Optional<PageData> findByPageKey(String pageKey);
}
