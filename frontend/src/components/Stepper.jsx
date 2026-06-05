export default function Stepper({ step }) {
  const steps = ["Profile", "Preferences", "Alerts", "Activate"];

  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ textAlign: "center", flex: 1 }}>
          <div
            style={{
              margin: "auto",
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: step >= i + 1 ? "#7c3aed" : "#374151",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i + 1}
          </div>
          <p style={{ fontSize: 12 }}>{s}</p>
        </div>
      ))}
    </div>
  );
}