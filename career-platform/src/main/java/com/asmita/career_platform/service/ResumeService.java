
package com.asmita.career_platform.service;

import com.asmita.career_platform.dto.ATSRequest;
import com.asmita.career_platform.dto.ATSResponse;
import com.asmita.career_platform.dto.MLRequest;
import com.asmita.career_platform.dto.MLResponse;
import com.asmita.career_platform.entity.*;
import com.asmita.career_platform.repository.*;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.rendering.ImageType;

import net.sourceforge.tess4j.ITesseract;
import net.sourceforge.tess4j.Tesseract;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.awt.image.BufferedImage;
import java.io.File;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ResumeService {

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ResumeAnalysisRepository analysisRepository;

    @Autowired
    private JobDescriptionRepository jobRepository;

    @Autowired
    private JobMatchRepository jobMatchRepository;

    @Autowired
    private RestTemplate restTemplate;

    public Long uploadResume(Long userId, MultipartFile file) {

        try {

            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Upload path
            String uploadPath = System.getProperty("user.dir") + "/uploads/";

            File uploadDir = new File(uploadPath);

            if (!uploadDir.exists()) {
                uploadDir.mkdirs();
            }

            // Save file
            String filePath = uploadPath + file.getOriginalFilename();

            File destination = new File(filePath);

            file.transferTo(destination);

            // Extract text using PDFBox and OCR fallback
            String extractedText = extractResumeText(destination);

            if (extractedText == null || extractedText.trim().isEmpty()) {
                throw new RuntimeException(
                        "Could not extract text from resume. Please upload a readable PDF."
                );
            }

            // Save Resume
            Resume resume = new Resume();

            resume.setUser(user);
            resume.setFileName(file.getOriginalFilename());
            resume.setFilePath(filePath);
            resume.setRawText(extractedText);
            resume.setUploadedAt(LocalDateTime.now());

            resumeRepository.save(resume);

            // ML Analysis
            MLRequest mlRequest = new MLRequest(extractedText);

            MLResponse mlResponse = restTemplate.postForObject(
                    "http://127.0.0.1:8000/analyze",
                    mlRequest,
                    MLResponse.class
            );

            ResumeAnalysis analysis = new ResumeAnalysis();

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

            // Job Matching
            List<JobDescription> jobs = jobRepository.findAll();

            for (JobDescription job : jobs) {

                ATSRequest atsRequest = new ATSRequest(
                        extractedText,
                        job.getDescription()
                );

                ATSResponse atsResponse = restTemplate.postForObject(
                        "http://127.0.0.1:8000/match",
                        atsRequest,
                        ATSResponse.class
                );

                JobMatch match = new JobMatch();

                match.setResume(resume);
                match.setJob(job);

                match.setMatchScore(
                        BigDecimal.valueOf(atsResponse.getMatch_score())
                );

                match.setMatchedAt(LocalDateTime.now());

                jobMatchRepository.save(match);
            }

            // Return automatically generated Resume ID
            return resume.getId();

        } catch (Exception e) {
            throw new RuntimeException(
                    "Resume upload or analysis failed: " + e.getMessage(), e
            );
        }
    }

    // PDFBox extraction with OCR fallback
    private String extractResumeText(File pdfFile) throws Exception {

        try (PDDocument document = Loader.loadPDF(pdfFile)) {

            PDFTextStripper pdfStripper = new PDFTextStripper();

            String extractedText = pdfStripper.getText(document);

            // If PDFBox extracts insufficient text, use OCR
            if (extractedText == null || extractedText.trim().length() < 50) {

                System.out.println("Scanned PDF detected. Starting OCR...");

                ITesseract tesseract = new Tesseract();

                tesseract.setDatapath(
                        "C:\\Program Files\\Tesseract-OCR\\tessdata"
                );

                tesseract.setLanguage("eng");

                PDFRenderer renderer = new PDFRenderer(document);

                StringBuilder ocrText = new StringBuilder();

                // Perform OCR on every PDF page
                for (int page = 0; page < document.getNumberOfPages(); page++) {

                    BufferedImage image = renderer.renderImageWithDPI(
                            page,
                            300,
                            ImageType.RGB
                    );

                    String pageText = tesseract.doOCR(image);

                    ocrText.append(pageText).append("\n");
                }

                extractedText = ocrText.toString();

                System.out.println("OCR extraction completed.");
            }

            return extractedText;
        }
    }
}
