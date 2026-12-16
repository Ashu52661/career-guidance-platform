package com.asmita.career_platform.controller;

import com.asmita.career_platform.entity.InterviewQuestion;
import com.asmita.career_platform.repository.InterviewQuestionRepository;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interview")
public class InterviewQuestionController {

    @Autowired
    private InterviewQuestionRepository questionRepository;

    // Save Question
    @PostMapping("/add")
    public InterviewQuestion addQuestion(
            @RequestBody InterviewQuestion question
    ) {

        return questionRepository.save(question);
    }

    // Get All Questions
    @GetMapping("/all")
    public List<InterviewQuestion> getAllQuestions() {

        return questionRepository.findAll();
    }

    // Get Questions By Skill
    @GetMapping("/skill/{skill}")
    public List<InterviewQuestion> getBySkill(
            @PathVariable String skill
    ) {

        return questionRepository.findBySkill(skill);
    }

    // Get Questions By Difficulty
    @GetMapping("/difficulty/{difficulty}")
    public List<InterviewQuestion> getByDifficulty(
            @PathVariable InterviewQuestion.Difficulty difficulty
    ) {

        return questionRepository.findByDifficulty(difficulty);
    }

    // Get Questions By Job
    @GetMapping("/job/{jobId}")
    public List<InterviewQuestion> getByJob(
            @PathVariable Long jobId
    ) {

        return questionRepository.findByJobId(jobId);
    }
}