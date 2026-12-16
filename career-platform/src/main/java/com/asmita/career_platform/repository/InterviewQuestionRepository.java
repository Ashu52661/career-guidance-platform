package com.asmita.career_platform.repository;

import com.asmita.career_platform.entity.InterviewQuestion;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewQuestionRepository
        extends JpaRepository<InterviewQuestion, Long> {

    List<InterviewQuestion> findBySkill(String skill);

    List<InterviewQuestion> findByDifficulty(
            InterviewQuestion.Difficulty difficulty
    );

    List<InterviewQuestion> findByJobId(Long jobId);
}