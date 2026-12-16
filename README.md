# Career Guidance Platform

An AI-powered Career Guidance and Resume Analysis Platform that helps users evaluate their resumes, identify skill gaps, explore relevant job opportunities, and prepare for interviews.

## Overview

The Career Guidance Platform combines a React frontend, Java Spring Boot backend, MySQL database, and Python-based machine learning service to provide resume analysis and career guidance.

Users can upload their resumes and receive insights to help them understand their career readiness and areas for improvement.

## Key Features

- **Resume Upload:** Upload resumes in PDF format.
- **ATS Score Analysis:** Evaluate resumes and generate an ATS score.
- **Job Recommendations:** Identify relevant job opportunities based on resume skills.
- **Skill Gap Analysis:** Highlight skills that users can improve.
- **Interview Preparation:** Generate relevant interview questions and preparation topics.
- **User Authentication:** Secure registration and login using JWT authentication.
- **Resume Text Extraction:** Extract text from uploaded resumes for analysis.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Java, Spring Boot |
| Database | MySQL |
| Machine Learning | Python, Scikit-learn |
| ML API | FastAPI |
| Authentication | JWT, Spring Security |
| Resume Processing | Apache PDFBox, Tesseract OCR |
| API Documentation | Swagger / OpenAPI |

## Project Structure

```text
career-GUIDENCE/
│
├── career-frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── career-platform/
│   ├── src/
│   ├── pom.xml
│   └── mvnw
│
├── ml_services/
│   ├── main.py
│   ├── train_model.py
│   ├── career_model.pkl
│   └── dataset.csv
│
├── .gitignore
├── package.json
└── README.md
```

## Application Architecture

1. The user uploads a resume through the React frontend.
2. The Spring Boot backend handles the upload and extracts resume text.
3. Resume information is stored in the MySQL database.
4. The backend communicates with the Python ML service for analysis.
5. Analysis results are retrieved and displayed through the frontend.

## Getting Started

### Prerequisites

- Java Development Kit (JDK)
- Maven
- Node.js and npm
- Python
- MySQL

### 1. Clone the Repository

```bash
git clone https://github.com/Ashu52661/career-guidance-platform.git
cd career-guidance-platform
```

### 2. Configure the Database

Create a MySQL database named:

```sql
CREATE DATABASE career_guidance;
```

Configure your database connection and required environment variables locally. Do not commit actual passwords or secret keys.

### 3. Run the Backend

```bash
cd career-platform
mvnw.cmd spring-boot:run
```

### 4. Run the Frontend

Open another terminal:

```bash
cd career-frontend
npm install
npm run dev
```

### 5. Run the Machine Learning Service

Open another terminal:

```bash
cd ml_services
python -m uvicorn main:app --reload
```

Install the Python dependencies required by the ML service before starting it.

## Future Enhancements

- Improve job recommendation accuracy.
- Expand career path recommendations.
- Enhance resume analysis and skill matching.
- Deploy the application for public access.

## Author

**Asmita Ubale**

Computer Engineering | AI & ML

[GitHub Profile](https://github.com/Ashu52661)

---

*This project is developed as an academic and portfolio project to explore full-stack development and machine learning integration.*