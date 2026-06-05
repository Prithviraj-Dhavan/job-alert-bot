import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);

  const uploadResume = async () => {
    if (!file) return alert("Upload resume first");

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const res = await axios.post(
        "http://localhost:3000/api/upload-resume",
        formData
      );

      setSkills(res.data.skills);

      alert("✅ Skills extracted!");
    } catch (err) {
      console.error(err);
      alert("❌ Upload failed");
    }
  };

  const startTracking = async () => {
    try {
      setLoading(true);

      await axios.get("http://localhost:3000/api/run");

      alert("📧 Email sent!");
    } catch (err) {
      alert("❌ Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>🚀 JobPulse AI</h1>

      {/* UPLOAD */}
      <div className="card">
        <h2>📄 Upload Resume</h2>

        <input type="file" onChange={(e) => setFile(e.target.files[0])} />

        <button onClick={uploadResume}>Upload & Extract Skills</button>

        <p>Skills: {skills.join(", ")}</p>
      </div>

      {/* START */}
      <button onClick={startTracking} disabled={loading}>
        {loading ? "Running..." : "Start Job Tracking"}
      </button>
    </div>
  );
}

export default App;