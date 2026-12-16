package com.asmita.career_platform.repository;

import com.asmita.career_platform.entity.JobMatch;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobMatchRepository extends JpaRepository<JobMatch, Long> {

}