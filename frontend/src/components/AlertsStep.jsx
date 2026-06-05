export default function AlertsStep() {
  return (
    <>
      <h2>Alerts</h2>

      <select className="input">
        <option>Daily</option>
        <option>Weekly</option>
      </select>

      <label>
        <input type="checkbox" defaultChecked /> Email Alerts
      </label>
    </>
  );
}