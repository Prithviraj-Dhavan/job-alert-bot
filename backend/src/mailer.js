const nodemailer = require("nodemailer");

async function sendEmail(jobs) {

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const jobList = jobs.map(j => `
    <div style="margin-bottom:15px;">
      <b>${j.title}</b> at ${j.company} <br/>
      📍 ${j.location} <br/>
      <a href="${j.applyLink}">Apply Here</a>
    </div>
  `).join("");

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: process.env.ALERT_TO,
    subject: "🚀 Job Alerts",
    html: `<h2>Filtered Jobs</h2>${jobList}`,
  });
}

module.exports = { sendEmail };