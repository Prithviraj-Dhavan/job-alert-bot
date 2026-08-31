// ================================================================
//  src/emailService.js
//  Sends the job alert email via Gmail (Nodemailer)
//  with a fully styled HTML template.
// ================================================================

const nodemailer = require("nodemailer");
const PROFILE    = require("./profile");
const logger     = require("./logger");

// ── Escape HTML special characters ──────────────────────────────
function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ── Create reusable transporter ──────────────────────────────────
function createTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,   // Gmail App Password (16 chars)
    },
  });
}

// ── Build one job card block ─────────────────────────────────────
function jobCard(job, index) {
  const skillBadges = (job.matchedSkills || []).slice(0, 6).map(s =>
    `<span style="background:#ede9ff;color:#6d28d9;border-radius:4px;padding:2px 8px;font-size:11px;margin:2px 3px 2px 0;display:inline-block;font-weight:600;">${esc(s)}</span>`
  ).join("");

  const scoreBg = job.matchScore >= 85 ? "#dcfce7" : job.matchScore >= 70 ? "#fef9c3" : "#f0f0f8";
  const scoreColor = job.matchScore >= 85 ? "#166534" : job.matchScore >= 70 ? "#854d0e" : "#4338ca";

  return `
<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:14px;border:1px solid #e4e4ef;border-radius:12px;overflow:hidden;background:#ffffff;">
  <tr>
    <!-- Left accent bar -->
    <td width="5" style="background:linear-gradient(180deg,#7c3aed,#06b6d4);border-radius:12px 0 0 12px;">&nbsp;</td>
    <td style="padding:18px 20px 16px;">

      <!-- Row 1: title + score badge -->
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td>
            <p style="margin:0 0 3px;font-size:16px;font-weight:700;color:#0f0f1a;line-height:1.3;">${esc(job.title)}</p>
            <p style="margin:0;font-size:12px;color:#6b7280;">${esc(job.company)} &nbsp;·&nbsp; ${esc(job.location)}</p>
          </td>
          <td width="60" style="text-align:right;vertical-align:top;">
            <span style="display:inline-block;background:${scoreBg};color:${scoreColor};border-radius:6px;padding:4px 8px;font-size:12px;font-weight:700;white-space:nowrap;">${job.matchScore}%</span>
          </td>
        </tr>
      </table>

      <!-- Row 2: meta badges -->
      <p style="margin:10px 0 6px;font-size:0;">
        <span style="display:inline-block;background:#ecfdf5;color:#065f46;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:600;margin-right:6px;">💰 ${esc(job.salary)}</span>
        <span style="display:inline-block;background:#fffbeb;color:#92400e;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:600;margin-right:6px;">🌐 ${esc(job.platform)}</span>
        ${job.postedAgo ? `<span style="display:inline-block;background:#f3f4f6;color:#4b5563;border-radius:999px;padding:3px 10px;font-size:11px;margin-right:6px;">📅 ${esc(job.postedAgo)}</span>` : ""}
      </p>

      <!-- Row 3: matched skills -->
      ${skillBadges ? `<p style="margin:6px 0 10px;font-size:0;">${skillBadges}</p>` : ""}

      <!-- Row 4: description snippet -->
      ${job.description ? `<p style="margin:0 0 14px;font-size:13px;color:#4b5563;line-height:1.6;">${esc(job.description.slice(0, 200))}${job.description.length > 200 ? "…" : ""}</p>` : ""}

      <!-- CTA button -->
      <a href="${esc(job.applyLink)}" target="_blank"
         style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#06b6d4);color:#ffffff;text-decoration:none;border-radius:8px;padding:9px 22px;font-size:13px;font-weight:700;letter-spacing:0.02em;">
        → Apply Now
      </a>

    </td>
  </tr>
</table>`;
}

// ── Full email HTML ──────────────────────────────────────────────
function buildHTML(jobs) {
  const dateStr = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const topScore    = jobs[0]?.matchScore || 0;
  const platforms   = [...new Set(jobs.map(j => j.platform))].join(" · ");
  const jobCardsHTML = jobs.map((j, i) => jobCard(j, i)).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>JobPulse AI — ${jobs.length} New Jobs</title>
</head>
<body style="margin:0;padding:0;background:#f4f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f9;padding:24px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

  <!-- ── Header ────────────────────────────────────── -->
  <tr>
    <td style="background:linear-gradient(135deg,#1e0938 0%,#0a1628 50%,#0d2a2a 100%);border-radius:16px 16px 0 0;padding:28px 32px 24px;text-align:center;">
      <p style="margin:0 0 4px;font-size:28px;font-weight:900;color:#ffffff;letter-spacing:-0.5px;">⚡ JobPulse AI</p>
      <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.6);letter-spacing:0.05em;">${dateStr}</p>
    </td>
  </tr>

  <!-- ── Summary bar ───────────────────────────────── -->
  <tr>
    <td style="background:#ffffff;border-left:1px solid #e4e4ef;border-right:1px solid #e4e4ef;padding:16px 32px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td align="center" style="padding:0 8px;">
            <p style="margin:0;font-size:24px;font-weight:800;color:#7c3aed;">${jobs.length}</p>
            <p style="margin:2px 0 0;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.06em;">Jobs Found</p>
          </td>
          <td align="center" style="padding:0 8px;border-left:1px solid #f0f0f8;border-right:1px solid #f0f0f8;">
            <p style="margin:0;font-size:24px;font-weight:800;color:#06b6d4;">${topScore}%</p>
            <p style="margin:2px 0 0;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.06em;">Top Match</p>
          </td>
          <td align="center" style="padding:0 8px;">
            <p style="margin:0;font-size:13px;font-weight:700;color:#374151;">${platforms}</p>
            <p style="margin:2px 0 0;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.06em;">Platforms</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>

  <!-- ── Greeting ──────────────────────────────────── -->
  <tr>
    <td style="background:#ffffff;border-left:1px solid #e4e4ef;border-right:1px solid #e4e4ef;padding:0 32px 20px;">
      <p style="margin:0;font-size:15px;color:#374151;line-height:1.6;">
        Hey <strong style="color:#0f0f1a;">${esc(PROFILE.name)}</strong> 👋 &nbsp;
        Here are today's best-matched jobs for your profile. Each one was scored against your skills in <strong>${(PROFILE.skills || []).slice(0, 5).join(", ") || "software development"}</strong> and more.
      </p>
    </td>
  </tr>

  <!-- ── Job cards ─────────────────────────────────── -->
  <tr>
    <td style="background:#f9f9fd;border:1px solid #e4e4ef;padding:20px 24px;">
      ${jobCardsHTML}
    </td>
  </tr>

  <!-- ── Footer ────────────────────────────────────── -->
  <tr>
    <td style="background:#ffffff;border:1px solid #e4e4ef;border-radius:0 0 16px 16px;padding:20px 32px;text-align:center;">
      <p style="margin:0 0 6px;font-size:12px;color:#9ca3af;">
        JobPulse AI &nbsp;·&nbsp; Automated by Prithviraj Dhavan
      </p>
      <p style="margin:0;font-size:11px;color:#c4c4d0;">
        Searches run daily at 9:00 AM IST &nbsp;·&nbsp; ${platforms}
      </p>
    </td>
  </tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

// ── Plain-text fallback ──────────────────────────────────────────
function buildText(jobs) {
  const lines = jobs.map((j, i) =>
    `${i + 1}. ${j.title}\n   Company : ${j.company}\n   Location: ${j.location}\n   Salary  : ${j.salary}\n   Platform: ${j.platform}\n   Match   : ${j.matchScore}%\n   Skills  : ${(j.matchedSkills || []).join(", ")}\n   Apply   : ${j.applyLink}\n`
  );
  return `JobPulse AI — ${jobs.length} New Jobs Found\n${"─".repeat(50)}\n\n${lines.join("\n")}`;
}

// ── Main send function ───────────────────────────────────────────
async function sendEmailAlert(jobs) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    logger.warn("[Email] Skipped — EMAIL_USER or EMAIL_PASS not set in .env");
    return;
  }

  const transporter = createTransporter();
  const dateLabel   = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const subject     = `⚡ JobPulse: ${jobs.length} New Jobs — ${dateLabel} | Top match ${jobs[0]?.matchScore || 0}%`;

  try {
    const info = await transporter.sendMail({
      from   : `"JobPulse AI ⚡" <${process.env.EMAIL_USER}>`,
      to     : process.env.ALERT_TO,
      subject,
      text   : buildText(jobs),
      html   : buildHTML(jobs),
    });
    logger.info(`[Email] ✅ Sent to ${process.env.ALERT_TO} | Message-ID: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error("[Email] ❌ Failed to send:", err.message);
    throw err;
  }
}

// ── Test-connection helper ───────────────────────────────────────
async function verifyEmailConfig() {
  const transporter = createTransporter();
  await transporter.verify();
  logger.info("[Email] Gmail credentials verified ✅");
}

module.exports = { sendEmailAlert, verifyEmailConfig, buildHTML };
