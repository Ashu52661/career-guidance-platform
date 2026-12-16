package com.asmita.career_platform.repository;

import com.asmita.career_platform.entity.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {

    Optional<ResumeAnalysis> findFirstByResumeIdOrderByAnalyzedAtDesc(Long resumeId);
}