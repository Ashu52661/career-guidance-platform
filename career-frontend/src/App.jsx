import "./index.css";
import { useState, useEffect } from "react";

// ─── API BASE ───────────────────────────────────────────────────────────────
const API = "http://localhost:8080/api";

// ─── AUTH HELPERS ────────────────────────────────────────────────────────────
const getToken = () => localStorage.getItem("token");
const getUser  = () => JSON.parse(localStorage.getItem("user") || "null");

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// ─── ROOT APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]   = useState("login");   // login | register | dashboard | upload | analyze | jobs | interview | admin
  const [user, setUser]   = useState(getUser());
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setPage("login");
  };

  const nav = (p) => setPage(p);

  if (!user) {
    return (
      <div className="app-root">
        {toast && <Toast toast={toast} />}
        {page === "login"
          ? <LoginPage setUser={setUser} nav={nav} showToast={showToast} />
          : <RegisterPage nav={nav} showToast={showToast} />}
      </div>
    );
  }

  return (
    <div className="app-root">
      {toast && <Toast toast={toast} />}
      <Sidebar user={user} page={page} nav={nav} logout={logout} />
      <main className="main-content">
        {page === "dashboard"  && <Dashboard user={user} showToast={showToast} />}
        {page === "upload"     && <UploadResume user={user} nav={nav} showToast={showToast} />}
        {page === "analyze"    && <AnalyzePage showToast={showToast} />}
        {page === "jobs"       && <JobsPage showToast={showToast} />}
        {page === "interview"  && <InterviewPage showToast={showToast} />}
        {page === "admin"      && user.role === "ADMIN" && <AdminPage showToast={showToast} />}
      </main>
    </div>
  );
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
function Toast({ toast }) {
  return (
    <div className={`toast toast--${toast.type}`}>
      <span className="toast__icon">{toast.type === "success" ? "✓" : "✕"}</span>
      {toast.msg}
    </div>
  );
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
function Sidebar({ user, page, nav, logout }) {
  const links = [
    { id: "dashboard", label: "Dashboard",        icon: "⊞" },
    { id: "upload",    label: "Upload Resume",     icon: "↑" },
    { id: "analyze",   label: "ATS Analysis",      icon: "◎" },
    { id: "jobs",      label: "Job Matching",      icon: "⋈" },
    { id: "interview", label: "Interview Prep",    icon: "?" },
    ...(user.role === "ADMIN"
      ? [{ id: "admin", label: "Admin Panel", icon: "⚙" }]
      : []),
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">CP</span>
        <div>
          <p className="sidebar__brand-name">CareerPlatform</p>
          <p className="sidebar__brand-tag">AI-Powered Guidance</p>
        </div>
      </div>

      <div className="sidebar__user">
        <div className="sidebar__avatar">{user.name?.[0]?.toUpperCase() ?? "U"}</div>
        <div>
          <p className="sidebar__user-name">{user.name}</p>
          <p className="sidebar__user-role">{user.role}</p>
        </div>
      </div>

      <nav className="sidebar__nav">
        {links.map((l) => (
          <button
            key={l.id}
            className={`sidebar__link${page === l.id ? " sidebar__link--active" : ""}`}
            onClick={() => nav(l.id)}
          >
            <span className="sidebar__link-icon">{l.icon}</span>
            {l.label}
          </button>
        ))}
      </nav>

      <button className="sidebar__logout" onClick={logout}>
        ⎋ Logout
      </button>
    </aside>
  );
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────
function LoginPage({ setUser, nav, showToast }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res  = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Invalid credentials");
      const data = await res.json();  // { token }

      // Decode user info from token payload (base64 middle part)
      const payload = JSON.parse(atob(data.token.split(".")[1]));
      const user = {
        name:  payload.sub || form.email.split("@")[0],
        email: payload.sub,
        role:  payload.role || "USER",
        token: data.token,
      };
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);
      showToast("Welcome back!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="auth-card__logo">CP</span>
          <h1 className="auth-card__title">Sign in</h1>
          <p className="auth-card__sub">AI-Powered Career Guidance Platform</p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handle}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handle}
              required
            />
          </div>

          <button className="btn btn--primary btn--full" disabled={loading}>
            {loading ? <Spinner /> : "Sign in →"}
          </button>
        </form>

        <p className="auth-card__switch">
          No account?{" "}
          <button className="link-btn" onClick={() => nav("register")}>
            Create one
          </button>
        </p>
      </div>
    </div>
  );
}

// ─── REGISTER ────────────────────────────────────────────────────────────────
function RegisterPage({ nav, showToast }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role: "USER" }),
      });
      if (!res.ok) throw new Error("Registration failed");
      showToast("Account created! Please sign in.");
      nav("login");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="auth-card__logo">CP</span>
          <h1 className="auth-card__title">Create account</h1>
          <p className="auth-card__sub">Start your AI career journey</p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Full name</label>
            <input
              className="form-input"
              type="text"
              name="name"
              placeholder="Asmita Sharma"
              value={form.name}
              onChange={handle}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email address</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handle}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={handle}
              required
            />
          </div>

          <button className="btn btn--primary btn--full" disabled={loading}>
            {loading ? <Spinner /> : "Create account →"}
          </button>
        </form>

        <p className="auth-card__switch">
          Already have an account?{" "}
          <button className="link-btn" onClick={() => nav("login")}>
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({ user }) {
  // Static stats cards — in production wire these to /api/dashboard/stats
  const stats = [
    { label: "Resumes Uploaded",  value: "—", icon: "↑" },
    { label: "ATS Score (Latest)", value: "—", icon: "◎" },
    { label: "Job Matches",       value: "—", icon: "⋈" },
    { label: "Skills Detected",   value: "—", icon: "✦" },
  ];

  return (
    <div className="page">
      <div className="page__header">
        <h2 className="page__title">Dashboard</h2>
        <p className="page__sub">Welcome back, {user.name}. Here's your career snapshot.</p>
      </div>

      <div className="stats-grid">
        {stats.map((s) => (
          <div className="stat-card" key={s.label}>
            <span className="stat-card__icon">{s.icon}</span>
            <p className="stat-card__value">{s.value}</p>
            <p className="stat-card__label">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="info-banner">
        <p className="info-banner__text">
          ✦ Upload your resume to get started with AI-powered ATS scoring and skill extraction.
        </p>
      </div>

      <div className="steps-grid">
        {[
          { step: "01", title: "Upload Resume",      desc: "PDF or DOCX — we extract all text automatically." },
          { step: "02", title: "Run ATS Analysis",   desc: "Our ML model scores your resume and extracts skills." },
          { step: "03", title: "Match Jobs",         desc: "Cosine similarity matches you to the best JDs." },
          { step: "04", title: "Prepare for Viva",   desc: "Get role-specific interview questions by skill." },
        ].map((s) => (
          <div className="step-card" key={s.step}>
            <span className="step-card__num">{s.step}</span>
            <h3 className="step-card__title">{s.title}</h3>
            <p className="step-card__desc">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── UPLOAD RESUME ────────────────────────────────────────────────────────────
function UploadResume({ user, nav, showToast }) {
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [resumeId, setResumeId] = useState(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (f) => {
    if (!f) return;
    const allowed = ["application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(f.type)) {
      showToast("Only PDF or DOCX files are accepted.", "error");
      return;
    }
    setFile(f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const upload = async () => {
    if (!file) return showToast("Please select a file first.", "error");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("userId", user.id ?? 1);  // use actual user id if available
      fd.append("file", file);

      const res = await fetch(`${API}/resumes/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      if (!res.ok) throw new Error("Upload failed");
      const text = await res.text();
      const uploadedResumeId = Number(text);

      if (!uploadedResumeId) {
       throw new Error("Resume uploaded, but no valid Resume ID was returned.");
      }

      localStorage.setItem("resumeId", uploadedResumeId);
      setResumeId(uploadedResumeId);

      showToast("Resume uploaded successfully!");
    } 
    catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <h2 className="page__title">Upload Resume</h2>
        <p className="page__sub">Supports PDF and DOCX. Text is extracted automatically.</p>
      </div>

      <div
        className={`dropzone${dragging ? " dropzone--active" : ""}${file ? " dropzone--filled" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <span className="dropzone__icon">↑</span>
        {file ? (
          <>
            <p className="dropzone__filename">{file.name}</p>
            <p className="dropzone__size">{(file.size / 1024).toFixed(1)} KB</p>
          </>
        ) : (
          <>
            <p className="dropzone__title">Drag & drop your resume here</p>
            <p className="dropzone__sub">or click to browse files</p>
          </>
        )}
        <input
          className="dropzone__input"
          type="file"
          accept=".pdf,.docx"
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      <div className="upload-actions">
        <button
          className="btn btn--primary"
          onClick={upload}
          disabled={!file || loading}
        >
          {loading ? <Spinner /> : "Upload Resume →"}
        </button>
        {file && (
          <button className="btn btn--ghost" onClick={() => setFile(null)}>
            Clear
          </button>
        )}
      </div>

      {resumeId && (
        <div className="success-box">
          <p className="success-box__title">✓ Upload successful</p>
          <p className="success-box__text">
            Resume saved. Go to <strong>ATS Analysis</strong> to analyze it.
          </p>
          <button className="btn btn--primary" onClick={() => nav("analyze")}>
            Analyze Now →
          </button>
        </div>
      )}
    </div>
  );
}

// ─── ATS ANALYSIS ────────────────────────────────────────────────────────────
function AnalyzePage({ showToast }) {
  const [resumeId, setResumeId] = useState(
  localStorage.getItem("resumeId") || "");
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);

  const analyze = async () => {
  const savedResumeId = localStorage.getItem("resumeId");

  if (!savedResumeId) {
    return showToast("Please upload your resume first.", "error");
  }

  setLoading(true);

  try {
    const res = await fetch(`${API}/analysis/analyze`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        resumeId: Number(savedResumeId),
      }),
    });

    if (!res.ok) {
      throw new Error("Analysis failed");
    }

    const text = await res.text();

    const r2 = await fetch(
      `${API}/analysis/result/${savedResumeId}`,
      {
        headers: authHeaders(),
      }
    );

    if (r2.ok) {
      setResult(await r2.json());
    } else {
      setResult({ message: text });
    }

    showToast("Resume analysis completed successfully!");
  } catch (err) {
    showToast(err.message, "error");
  } finally {
    setLoading(false);
  }
};

  const skills = result?.extractedSkills
    ? result.extractedSkills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="page">
      <div className="page__header">
        <h2 className="page__title">ATS Resume Analysis</h2>
        <p className="page__sub">
        Analyze your uploaded resume to extract skills and calculate your ATS score.
        </p>
      </div>

      <div className="analyze-form">
      <button
      className="btn btn--primary"
      onClick={analyze}
      disabled={loading}
      >
      {loading ? <Spinner /> : "Run Analysis →"}
      </button>
      </div>

      {result && (
        <div className="result-section">
          {result.atsScore !== undefined && (
            <div className="score-card">
              <div className="score-ring">
                <svg viewBox="0 0 120 120" className="score-ring__svg">
                  <circle cx="60" cy="60" r="50" className="score-ring__bg" />
                  <circle
                    cx="60" cy="60" r="50"
                    className="score-ring__fill"
                    strokeDasharray={`${(result.atsScore / 100) * 314} 314`}
                    strokeDashoffset="0"
                    transform="rotate(-90 60 60)"
                  />
                </svg>
                <span className="score-ring__value">{result.atsScore}%</span>
              </div>
              <div className="score-card__info">
                <h3 className="score-card__title">ATS Score</h3>
                <p className="score-card__desc">
                  {result.atsScore >= 75
                    ? "Excellent match! Your resume aligns well."
                    : result.atsScore >= 50
                    ? "Good match. Consider adding more relevant keywords."
                    : "Needs improvement. Tailor your resume to the job description."}
                </p>
                {result.careerCategory && (
                  <span className="badge badge--blue">
                    Career: {result.careerCategory}
                  </span>
                )}
              </div>
            </div>
          )}

          {skills.length > 0 && (
            <div className="skills-section">
              <h3 className="section-title">Extracted Skills</h3>
              <div className="skills-grid">
                {skills.map((sk) => (
                  <span className="skill-tag" key={sk}>{sk}</span>
                ))}
              </div>
            </div>
          )}

          {result.message && !result.atsScore && (
            <div className="info-banner">
              <p className="info-banner__text">✓ {result.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── JOBS PAGE ────────────────────────────────────────────────────────────────
function JobsPage({ showToast }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState([]);
  const [matching, setMatching] = useState(false);

  useEffect(() => {
    fetch(`${API}/jobs/all`, { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error("Could not load jobs");
        return r.json();
      })
      .then(setJobs)
      .catch(() => showToast("Could not load jobs", "error"))
      .finally(() => setLoading(false));
  }, []);

  const matchJobs = async () => {
    const savedResumeId = localStorage.getItem("resumeId");

    if (!savedResumeId) {
      return showToast("Please upload your resume first.", "error");
    }

    setMatching(true);

    try {
      const res = await fetch(
        `${API}/jobs/match/${savedResumeId}`,
        { headers: authHeaders() }
      );

      if (!res.ok) throw new Error("Job matching failed");

      setMatches(await res.json());
      showToast("Job matching completed successfully!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setMatching(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <h2 className="page__title">Job Matching</h2>
        <p className="page__sub">
          Find suitable jobs based on your uploaded resume using AI similarity.
        </p>
      </div>

      <div className="analyze-form">
        <button
          className="btn btn--primary"
          onClick={matchJobs}
          disabled={matching}
        >
          {matching ? <Spinner /> : "Find Matching Jobs →"}
        </button>
      </div>

      {matches.length > 0 && (
        <div className="result-section">
          <h3 className="section-title">Your Job Matches</h3>
          <div className="job-matches">
            {matches.map((m) => (
              <div className="match-card" key={m.id}>
                <div className="match-card__header">
                  <div>
                    <h4 className="match-card__title">
                      {m.job?.title ?? "Job"}
                    </h4>
                    <p className="match-card__company">
                      {m.job?.company}
                    </p>
                  </div>
                  <ScorePill score={m.matchScore} />
                </div>

                {m.job?.domain && (
                  <span className="badge badge--teal">
                    {m.job.domain}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="section-divider" />
      <h3 className="section-title">All Available Jobs</h3>

      {loading ? (
        <div className="loading-row">
          <Spinner /> Loading jobs…
        </div>
      ) : jobs.length === 0 ? (
        <p className="empty-state">
          No job descriptions available yet.
        </p>
      ) : (
        <div className="jobs-list">
          {jobs.map((j) => (
            <div className="job-card" key={j.id}>
              <div className="job-card__top">
                <div>
                  <h4 className="job-card__title">{j.title}</h4>
                  <p className="job-card__company">{j.company}</p>
                </div>
                {j.domain && (
                  <span className="badge badge--teal">
                    {j.domain}
                  </span>
                )}
              </div>

              <p className="job-card__desc">
                {j.description?.slice(0, 180)}
                {j.description?.length > 180 ? "…" : ""}
              </p>

              {j.requiredSkills && (
                <div className="skills-grid skills-grid--sm">
                  {j.requiredSkills.split(",").map((s) => (
                    <span className="skill-tag skill-tag--sm" key={s}>
                      {s.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── INTERVIEW PAGE ───────────────────────────────────────────────────────────
function InterviewPage({ showToast }) {
  const [tab, setTab]           = useState("all");  // all | skill | difficulty | job
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [filterVal, setFilterVal] = useState("");

  const fetchQuestions = async (endpoint) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/interview/${endpoint}`, {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to load questions");
      setQuestions(await res.json());
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions("all");
  }, []);

  const runFilter = () => {
    if (!filterVal.trim()) return;
    if (tab === "skill")      fetchQuestions(`skill/${filterVal}`);
    if (tab === "difficulty") fetchQuestions(`difficulty/${filterVal.toUpperCase()}`);
    if (tab === "job")        fetchQuestions(`job/${filterVal}`);
  };

  const diffColor = { EASY: "green", MEDIUM: "amber", HARD: "red" };

  return (
    <div className="page">
      <div className="page__header">
        <h2 className="page__title">Interview Prep</h2>
        <p className="page__sub">Browse and filter role-specific interview questions.</p>
      </div>

      <div className="tab-bar">
        {["all", "skill", "difficulty", "job"].map((t) => (
          <button
            key={t}
            className={`tab-btn${tab === t ? " tab-btn--active" : ""}`}
            onClick={() => { setTab(t); if (t === "all") fetchQuestions("all"); }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab !== "all" && (
        <div className="analyze-form">
          <div className="form-group">
            <input
              className="form-input form-input--inline"
              placeholder={
                tab === "skill" ? "e.g. Python"
                : tab === "difficulty" ? "EASY / MEDIUM / HARD"
                : "Job ID e.g. 1"
              }
              value={filterVal}
              onChange={(e) => setFilterVal(e.target.value)}
            />
          </div>
          <button className="btn btn--primary" onClick={runFilter}>
            Filter →
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-row"><Spinner /> Loading questions…</div>
      ) : questions.length === 0 ? (
        <p className="empty-state">No questions found.</p>
      ) : (
        <div className="questions-list">
          {questions.map((q, i) => (
            <div className="question-card" key={q.id ?? i}>
              <div className="question-card__meta">
                {q.skill && <span className="badge badge--blue">{q.skill}</span>}
                {q.difficulty && (
                  <span className={`badge badge--${diffColor[q.difficulty] ?? "gray"}`}>
                    {q.difficulty}
                  </span>
                )}
              </div>
              <p className="question-card__text">{q.question}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────
function AdminPage({ showToast }) {
  const [tab, setTab]   = useState("users");
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [newJob, setNewJob] = useState({
    title: "", company: "", description: "", requiredSkills: "", domain: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchJobs();
  }, []);

  const fetchUsers = () =>
    fetch(`${API}/admin/users`, { headers: authHeaders() })
      .then((r) => r.json())
      .then(setUsers)
      .catch(() => showToast("Could not load users", "error"));

  const fetchJobs = () =>
    fetch(`${API}/jobs/all`, { headers: authHeaders() })
      .then((r) => r.json())
      .then(setJobs)
      .catch(() => {});

  const addJob = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/jobs/add`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ ...newJob, createdAt: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error("Failed to add job");
      showToast("Job description added!");
      setNewJob({ title: "", company: "", description: "", requiredSkills: "", domain: "" });
      fetchJobs();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <h2 className="page__title">Admin Panel</h2>
        <p className="page__sub">Manage users, job descriptions, and platform data.</p>
      </div>

      <div className="tab-bar">
        <button className={`tab-btn${tab === "users" ? " tab-btn--active" : ""}`} onClick={() => setTab("users")}>Users</button>
        <button className={`tab-btn${tab === "jobs"  ? " tab-btn--active" : ""}`} onClick={() => setTab("jobs") }>Jobs</button>
        <button className={`tab-btn${tab === "addjob"? " tab-btn--active" : ""}`} onClick={() => setTab("addjob")}>+ Add Job</button>
      </div>

      {tab === "users" && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge badge--${u.role === "ADMIN" ? "red" : "blue"}`}>{u.role}</span></td>
                  <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "jobs" && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>ID</th><th>Title</th><th>Company</th><th>Domain</th></tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td>{j.id}</td>
                  <td>{j.title}</td>
                  <td>{j.company}</td>
                  <td>{j.domain}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "addjob" && (
        <form className="admin-form" onSubmit={addJob}>
          {[
            { name: "title",          label: "Job Title",         placeholder: "Software Engineer" },
            { name: "company",        label: "Company",           placeholder: "Acme Corp" },
            { name: "domain",         label: "Domain",            placeholder: "IT / Finance / Healthcare" },
            { name: "requiredSkills", label: "Required Skills",   placeholder: "Python, SQL, Machine Learning" },
          ].map((f) => (
            <div className="form-group" key={f.name}>
              <label className="form-label">{f.label}</label>
              <input
                className="form-input"
                placeholder={f.placeholder}
                value={newJob[f.name]}
                onChange={(e) => setNewJob({ ...newJob, [f.name]: e.target.value })}
                required={f.name === "title"}
              />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Job Description</label>
            <textarea
              className="form-input form-textarea"
              rows={5}
              placeholder="Full job description…"
              value={newJob.description}
              onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
              required
            />
          </div>
          <button className="btn btn--primary" disabled={loading}>
            {loading ? <Spinner /> : "Add Job Description →"}
          </button>
        </form>
      )}
    </div>
  );
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function Spinner() {
  return <span className="spinner" aria-label="Loading" />;
}

function ScorePill({ score }) {
  const val = parseFloat(score ?? 0);
  const cls =
    val >= 75 ? "score-pill--green"
    : val >= 50 ? "score-pill--amber"
    : "score-pill--red";
  return <span className={`score-pill ${cls}`}>{val.toFixed(1)}%</span>;
}