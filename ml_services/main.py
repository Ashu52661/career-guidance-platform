from fastapi import FastAPI
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List
import joblib
import re

app = FastAPI()

# Load trained ML model
model = joblib.load("career_model.pkl")


class ResumeRequest(BaseModel):
    text: str


class ResumeResponse(BaseModel):
    ats_score: float
    skills: List[str]
    career_category: str


# Skill database
SKILLS_DB = [
    "java",
    "spring boot",
    "python",
    "machine learning",
    "sql",
    "react",
    "html",
    "css",
    "javascript",
    "tensorflow",
    "pandas"
]


@app.post("/analyze", response_model=ResumeResponse)
def analyze_resume(request: ResumeRequest):

    text = request.text.lower()

    # Clean text
    text = re.sub(r'\s+', ' ', text)
    text = re.sub(r'[^a-zA-Z0-9\s]', '', text)

    # Skill Extraction
    extracted_skills = []

    for skill in SKILLS_DB:
        if skill in text:
            extracted_skills.append(skill.title())

    # ATS Score
    ats_score = min(len(extracted_skills) * 12.5, 100)

    # REAL ML Prediction
    prediction = model.predict([text])[0]

    return {
        "ats_score": ats_score,
        "skills": extracted_skills,
        "career_category": prediction
    }
class ATSRequest(BaseModel):
    resume_text: str
    job_description: str
@app.post("/match")
def match_resume(request: ATSRequest):

    documents = [
        request.resume_text,
        request.job_description
    ]

    tfidf = TfidfVectorizer()

    tfidf_matrix = tfidf.fit_transform(documents)

    similarity = cosine_similarity(
        tfidf_matrix[0:1],
        tfidf_matrix[1:2]
    )[0][0]

    match_score = round(similarity * 100, 2)

    return {
        "match_score": match_score
    }