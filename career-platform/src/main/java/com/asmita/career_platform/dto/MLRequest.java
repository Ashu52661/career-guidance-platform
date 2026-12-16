package com.asmita.career_platform.dto;

public class MLRequest {

    private String text;

    public MLRequest() {
    }

    public MLRequest(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}