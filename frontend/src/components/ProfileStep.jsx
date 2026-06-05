export default function ProfileStep() {
  return (
    <>
      <h2>Profile</h2>
      <input className="input" placeholder="Full Name" />
      <input className="input" placeholder="Email" />
      <input className="input" placeholder="Phone" />
      <input className="input" placeholder="Skills (React, Node...)" />
      <input type="file" />
    </>
  );
}