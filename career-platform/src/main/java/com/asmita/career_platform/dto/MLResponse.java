package com.asmita.career_platform.dto;

import java.util.List;

public class MLResponse {

    private double ats_score;
    private List<String> skills;
    private String career_category;

    public double getAts_score() {
        return ats_score;
    }

    public void setAts_score(double ats_score) {
        this.ats_score = ats_score;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }

    public String getCareer_category() {
        return career_category;
    }

    public void setCareer_category(String career_category) {
        this.career_category = career_category;
    }
}
