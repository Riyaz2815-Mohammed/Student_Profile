import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client.js";

export default function ProfileViewPage() {
  const [profile, setProfile] = useState(null);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await client.get("/profile/me");
        setProfile(data.profile);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="content">
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <Link to="/profile/create" className="btn btn-primary" style={{ textDecoration:"none", display:"block", textAlign:"center" }}>
            Create your profile
          </Link>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="content">
        <div className="card">
          <p style={{ color: "var(--color-muted)", marginBottom: 16 }}>
            You haven't created a profile yet.
          </p>
          <Link to="/profile/create" className="btn btn-primary" style={{ textDecoration:"none", display:"block", textAlign:"center" }}>
            Create profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="content">
      <div className="card card-wide">
        <h1 className="card-title">My Profile</h1>
        <p className="card-subtitle">Your academic information</p>

        <hr className="divider" />

        <div className="profile-grid">
          <div className="profile-field">
            <label>School</label>
            <p>{profile.school}</p>
          </div>

          <div className="profile-field">
            <label>Grade</label>
            <p>{profile.grade}th Grade</p>
          </div>

          <div className="profile-field">
            <label>GPA</label>
            <p><span className="gpa-badge">{Number(profile.gpa).toFixed(2)}</span></p>
          </div>

          <div className="profile-field">
            <label>Career Interest</label>
            <p>{profile.careerInterest}</p>
          </div>

          {profile.createdAt && (
            <div className="profile-field">
              <label>Profile created</label>
              <p>{new Date(profile.createdAt).toLocaleDateString()}</p>
            </div>
          )}
        </div>

        <hr className="divider" />

        <Link
          to="/profile/create"
          className="btn btn-secondary"
          id="btn-edit-profile"
          style={{ textDecoration: "none", display: "block", textAlign: "center" }}
        >
          Edit profile
        </Link>
      </div>
    </div>
  );
}
