import { useState } from "react";

export default function PreferencesStep({ setPreferences }) {

  const [data, setData] = useState({
    role: "",
    type: "",
    country: ""
  });

  const handleChange = (e) => {
    const updated = { ...data, [e.target.name]: e.target.value };
    setData(updated);
    setPreferences(updated); // 🔥 send to App
  };

  return (
    <>
      <h2>Preferences</h2>

      <input
        className="input"
        name="role"
        placeholder="Role (React, Full Stack...)"
        onChange={handleChange}
      />

      <input
        className="input"
        name="type"
        placeholder="Type (Internship / Full-time)"
        onChange={handleChange}
      />

      <input
        className="input"
        name="country"
        placeholder="Country (India, Remote...)"
        onChange={handleChange}
      />
    </>
  );
}