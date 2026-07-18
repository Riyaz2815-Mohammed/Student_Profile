import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client.js";

const CAREER_OPTIONS = [
  "Engineering",
  "Computer Science",
  "Medicine",
  "Business",
  "Law",
  "Arts & Design",
  "Education",
  "Science & Research",
  "Undecided",
];

const GRADE_OPTIONS = ["9", "10", "11", "12"];

export default function ProfileCreatePage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    school:         "",
    grade:          "",
    gpa:            "",
    careerInterest: "",
  });
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Basic client-side validation
    const gpaNum = parseFloat(form.gpa);
    if (isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4.0) {
      setError("GPA must be a number between 0.0 and 4.0.");
      return;
    }
    if (!form.school.trim()) {
      setError("School name is required.");
      return;
    }
    if (!form.grade) {
      setError("Please select a grade.");
      return;
    }
    if (!form.careerInterest) {
      setError("Please select a career interest.");
      return;
    }

    setLoading(true);
    try {
      await client.post("/profile", {
        school:         form.school.trim(),
        grade:          form.grade,
        gpa:            gpaNum,
        careerInterest: form.careerInterest,
      });
      setSuccess("Profile saved! Redirecting…");
      setTimeout(() => navigate("/profile/view"), 1200);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="content">
      <div className="card card-wide">
        <h1 className="card-title">Create your profile</h1>
        <p className="card-subtitle">Tell us about your academic background</p>

        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {/* School */}
          <div className="form-group">
            <label className="form-label" htmlFor="prof-school">School name</label>
            <input
              id="prof-school"
              name="school"
              type="text"
              className="form-input"
              placeholder="e.g. Lincoln High School"
              value={form.school}
              onChange={handleChange}
              required
              autoFocus
            />
          </div>

          {/* Grade */}
          <div className="form-group">
            <label className="form-label" htmlFor="prof-grade">Grade</label>
            <select
              id="prof-grade"
              name="grade"
              className="form-select"
              value={form.grade}
              onChange={handleChange}
              required
            >
              <option value="">— Select grade —</option>
              {GRADE_OPTIONS.map(g => (
                <option key={g} value={g}>{g}th Grade</option>
              ))}
            </select>
          </div>

          {/* GPA */}
          <div className="form-group">
            <label className="form-label" htmlFor="prof-gpa">GPA</label>
            <input
              id="prof-gpa"
              name="gpa"
              type="number"
              className="form-input"
              placeholder="0.0 – 4.0"
              min="0"
              max="4.0"
              step="0.01"
              value={form.gpa}
              onChange={handleChange}
              required
            />
            <p className="form-hint">Enter your cumulative GPA on a 4.0 scale.</p>
          </div>

          {/* Career Interest */}
          <div className="form-group">
            <label className="form-label" htmlFor="prof-career">Career interest</label>
            <select
              id="prof-career"
              name="careerInterest"
              className="form-select"
              value={form.careerInterest}
              onChange={handleChange}
              required
            >
              <option value="">— Select an interest —</option>
              {CAREER_OPTIONS.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button
            id="btn-create-profile"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Saving…" : "Save profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
