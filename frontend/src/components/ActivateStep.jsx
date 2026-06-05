import axios from "axios";

export default function ActivateStep({ preferences }) {

  const startTracking = async () => {
    try {
      const res = await axios.post(
        "http://localhost:3000/api/start",
        preferences
      );

      alert("✅ Job tracking started!");
      console.log(res.data);

    } catch (err) {
      console.error(err);
      alert("❌ Failed to start tracking");
    }
  };

  return (
    <>
      <h2>Activate</h2>

      <button
        onClick={startTracking}
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 10,
          background: "#7c3aed",
          color: "white",
          border: "none"
        }}
      >
        🚀 Start Job Tracking
      </button>
    </>
  );
}