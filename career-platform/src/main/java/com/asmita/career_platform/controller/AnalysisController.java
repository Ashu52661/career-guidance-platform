package com.asmita.career_platform.controller;

import com.asmita.career_platform.dto.AnalysisRequest;
import com.asmita.career_platform.dto.MLRequest;
import com.asmita.career_platform.dto.MLResponse;
import com.asmita.career_platform.entity.Resume;
import com.asmita.career_platform.entity.ResumeAnalysis;
import com.asmita.career_platform.repository.ResumeAnalysisRepository;
import com.asmita.career_platform.repository.ResumeRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api/analysis")
@SecurityRequirement(name = "bearerAuth")
public class AnalysisController {

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private ResumeAnalysisRepository analysisRepository;

    @Autowired
    private RestTemplate restTemplate;

    @PostMapping("/analyze")
    public String analyzeResume(@RequestBody AnalysisRequest request) {

        Resume resume = resumeRepository.findById(request.getResumeId())
                .orElseThrow(() -> new RuntimeException("Resume not found"));

        // Send resume text to Python ML API
        MLRequest mlRequest = new MLRequest(resume.getRawText());

        MLResponse mlResponse = restTemplate.postForObject(
                "http://127.0.0.1:8000/analyze",
                mlRequest,
                MLResponse.class
        );

        ResumeAnalysis analysis = analysisRepository
                .findFirstByResumeIdOrderByAnalyzedAtDesc(resume.getId())
                .orElseGet(ResumeAnalysis::new);

        analysis.setResume(resume);

        analysis.setAtsScore(
                BigDecimal.valueOf(mlResponse.getAts_score())
        );

        analysis.setExtractedSkills(
                String.join(", ", mlResponse.getSkills())
        );

        analysis.setCareerCategory(
                mlResponse.getCareer_category()
        );

        analysis.setAnalyzedAt(LocalDateTime.now());

        analysisRepository.save(analysis);

        return "AI Resume Analysis Completed";
    }
    @GetMapping("/result/{resumeId}")
    public ResumeAnalysis getResult(@PathVariable Long resumeId) {

        ResumeAnalysis analysis = analysisRepository
                .findFirstByResumeIdOrderByAnalyzedAtDesc(resumeId)
                .orElse(null);

        if (analysis == null) {
            throw new RuntimeException("Analysis not found");
        }

        return analysis;
    }
}
