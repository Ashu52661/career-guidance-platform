
package com.asmita.career_platform.controller;

import com.asmita.career_platform.service.ResumeService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Long uploadResume(
            @RequestParam("userId") Long userId,
            @RequestParam("file") MultipartFile file
    ) {

        return resumeService.uploadResume(userId, file);
    }
}
