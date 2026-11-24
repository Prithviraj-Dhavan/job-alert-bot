// ================================================================
//  src/emailService.js
//  Sends the job alert email via Gmail (Nodemailer)
//  with Groq LLM "Why this fits you" explanations & semantic scores.
// ================================================================

const nodemailer = require("nodemailer");
const { getProfile } = require("./profile");
const logger = require("./logger");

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
      pass: process.env.EMAIL_PASS, // Gmail App Password (16 chars)
    },
  });
}

// ── Build one job card block with AI explanation ─────────────────
function jobCard(job, index) {
  const skillBadges = (job.matchedSkills || []).slice(0, 6).map(s =>
    `<span style="background:#ede9ff;color:#6d28d9;border-radius:4px;padding:2px 8px;font-size:11px;margin:2px 3px 2px 0;display:inline-block;font-weight:600;">${esc(s)}</span>`
  ).join("");

  const scoreBg = job.matchScore >= 85 ? "#dcfce7" : job.matchScore >= 70 ? "#fef9c3" : "#f0f0f8";
  const scoreColor = job.matchScore >= 85 ? "#166534" : job.matchScore >= 70 ? "#854d0e" : "#4338ca";

  // Build Groq LLM "Why this fits you" reasoning block
  let aiExplanationBlock = "";
  if (job.whyThisFitsYou && job.whyThisFitsYou.length > 0) {
    const bulletsHtml = job.whyThisFitsYou.map(b => `<li style="margin-bottom:3px;">${esc(b)}</li>`).join("");
    aiExplanationBlock = `
    <div style="background:#f5f3ff;border-left:3px solid #7c3aed;padding:10px 14px;border-radius:6px;margin:12px 0 14px;">
      <p style="margin:0 0 5px;font-size:11px;font-weight:700;color:#6d28d9;text-transform:uppercase;letter-spacing:0.04em;">
        ⚡ Groq AI • Why This Fits You
      </p>
      <ul style="margin:0;padding-left:16px;font-size:12.5px;color:#374151;line-height:1.5;">
        ${bulletsHtml}
      </ul>
    </div>`;
  }

  return `
<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;border:1px solid #e4e4ef;border-radius:12px;overflow:hidden;background:#ffffff;">
  <tr>
    <!-- Left accent bar -->
    <td width="5" style="background:linear-gradient(180deg,#7c3aed,#06b6d4);border-radius:12px 0 0 12px;">&nbsp;</td>
    <td style="padding:18px 20px 16px;">

      <!-- Row 1: title + score badges -->
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td>
            <p style="margin:0 0 3px;font-size:16px;font-weight:700;color:#0f0f1a;line-height:1.3;">${esc(job.title)}</p>
            <p style="margin:0;font-size:12px;color:#6b7280;">${esc(job.company)} &nbsp;·&nbsp; ${esc(job.location)}</p>
          </td>
          <td width="120" style="text-align:right;vertical-align:top;">
            ${job.semanticScore ? `<span style="display:inline-block;background:#e0e7ff;color:#4338ca;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:700;margin-right:4px;">Vector: ${job.semanticScore}%</span>` : ""}
            <span style="display:inline-block;background:${scoreBg};color:${scoreColor};border-radius:6px;padding:4px 8px;font-size:12px;font-weight:700;white-space:nowrap;">${job.matchScore}%</span>
          </td>
        </tr>
      </table>

      <!-- Row 2: meta badges -->
      <p style="margin:10px 0 6px;font-size:0;">
        <span style="display:inline-block;background:#ecfdf5;color:#065f46;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:600;margin-right:6px;">💰 ${esc(job.salary)}</span>
        <span style="display:inline-block;background:#fffbeb;color:#92400e;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:600;margin-right:6px;">🌐 ${esc(job.platform)}</span>
        ${job.verdict ? `<span style="display:inline-block;background:#eff6ff;color:#1d4ed8;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:600;margin-right:6px;">✨ ${esc(job.verdict)}</span>` : ""}
      </p>

      <!-- Row 3: matched skills -->
      ${skillBadges ? `<p style="margin:6px 0 8px;font-size:0;">${skillBadges}</p>` : ""}

      <!-- Row 4: Groq AI Grounded Explanation -->
      ${aiExplanationBlock}

      <!-- Row 5: description snippet -->
      ${job.description ? `<p style="margin:0 0 14px;font-size:13px;color:#4b5563;line-height:1.6;">${esc(job.description.slice(0, 180))}${job.description.length > 180 ? "…" : ""}</p>` : ""}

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
function buildHTML(jobs, userProfile = null) {
  const profile = userProfile || getProfile();
  const userName = profile.name || "Job Seeker";
  const userSkills = (profile.skills || []).slice(0, 5).join(", ") || "software development";

  const dateStr = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    timeZone: profile.timezone || "Asia/Kolkata",
  });

  const platforms = [...new Set(jobs.map(j => j.platform))].join(" · ");
  const jobCardsHTML = jobs.map((j, i) => jobCard(j, i)).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>JobPulse AI — ${jobs.length} New Jobs for ${esc(userName)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f9;padding:24px 0 40px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;margin:0 auto;">

  <!-- ── Header ──────────────────────────────────────── -->
  <tr>
    <td style="background:linear-gradient(135deg,#1e1b4b 0%,#312e81 60%,#4338ca 100%);border-radius:16px 16px 0 0;padding:32px 32px 28px;text-align:left;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#a5b4fc;">⚡ JobPulse AI • Semantic Match Engine</p>
      <h1 style="margin:0 0 8px;font-size:24px;font-weight:800;color:#ffffff;line-height:1.25;">
        ${jobs.length} Grounded Job Matches
      </h1>
      <p style="margin:0;font-size:13px;color:#c7d2fe;">${dateStr} &nbsp;·&nbsp; Ranked via pgvector & Groq LLM</p>
    </td>
  </tr>

  <!-- ── User greeting ───────────────────────────────── -->
  <tr>
    <td style="background:#ffffff;border-left:1px solid #e4e4ef;border-right:1px solid #e4e4ef;padding:18px 32px 14px;">
      <p style="margin:0;font-size:14px;color:#374151;line-height:1.6;">
        Hey <strong style="color:#0f0f1a;">${esc(userName)}</strong> 👋 &nbsp;
        Here are today's top jobs selected using semantic vector embeddings and scored against your verified stack in <strong>${esc(userSkills)}</strong>.
      </p>
    </td>
  </tr>

  <!-- ── Job cards ─────────────────────────────────── -->
  <tr>
    <td style="background:#f9f9fd;border-left:1px solid #e4e4ef;border-right:1px solid #e4e4ef;padding:20px 24px;">
      ${jobCardsHTML}
    </td>
  </tr>

  <!-- ── Footer ────────────────────────────────────── -->
  <tr>
    <td style="background:#ffffff;border:1px solid #e4e4ef;border-radius:0 0 16px 16px;padding:20px 32px;text-align:center;">
      <p style="margin:0 0 6px;font-size:12px;color:#9ca3af;">
        JobPulse AI &nbsp;·&nbsp; Built with React, Node.js, FastAPI, pgvector, and Groq
      </p>
      <p style="margin:0;font-size:11px;color:#c4c4d0;">
        Delivered daily sharp at ${profile.alertTime || "09:00"} (${profile.timezone || "IST"}) &nbsp;·&nbsp; Sources: ${platforms}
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
function buildText(jobs, userProfile = null) {
  const profile = userProfile || getProfile();
  const lines = jobs.map((j, i) =>
    `${i + 1}. ${j.title}\n   Company : ${j.company}\n   Location: ${j.location}\n   Salary  : ${j.salary}\n   Match   : ${j.matchScore}%\n   Why     : ${(j.whyThisFitsYou || []).join(" | ")}\n   Apply   : ${j.applyLink}\n`
  );
  return `JobPulse AI — ${jobs.length} New Jobs for ${profile.name || "You"}\n${"─".repeat(50)}\n\n${lines.join("\n")}`;
}

// ── Main send function ───────────────────────────────────────────
async function sendEmailAlert(jobs, targetUserOrEmail = null) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    logger.warn("[Email] Skipped — EMAIL_USER or EMAIL_PASS not set in .env");
    throw new Error("EMAIL_USER or EMAIL_PASS is not configured in backend/.env.");
  }

  let targetProfile = null;
  let targetEmail = null;

  if (typeof targetUserOrEmail === "string") {
    targetEmail = targetUserOrEmail.trim();
    targetProfile = { ...getProfile(), email: targetEmail };
  } else if (targetUserOrEmail && typeof targetUserOrEmail === "object") {
    targetProfile = targetUserOrEmail;
    targetEmail = (targetUserOrEmail.email || "").trim();
  } else {
    targetProfile = getProfile();
    targetEmail = (targetProfile?.email || process.env.ALERT_TO || "").trim();
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!targetEmail || !emailRegex.test(targetEmail)) {
    const errorMsg = `No valid destination email provided for alert. (Received: "${targetEmail}")`;
    logger.error(`[Email] ❌ ${errorMsg}`);
    throw new Error(errorMsg);
  }

  const transporter = createTransporter();
  const dateLabel = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const topMatch = jobs[0]?.matchScore || 0;
  const subject = `⚡ JobPulse: ${jobs.length} Grounded Jobs — ${dateLabel} | Top match ${topMatch}% (Groq AI)`;

  try {
    const info = await transporter.sendMail({
      from   : `"JobPulse AI ⚡" <${process.env.EMAIL_USER}>`,
      to     : targetEmail,
      subject,
      text   : buildText(jobs, targetProfile),
      html   : buildHTML(jobs, targetProfile),
    });
    logger.info(`[Email] ✅ Sent alert to ${targetEmail} (${targetProfile.name || "User"}) | Message-ID: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error(`[Email] ❌ Failed to send to ${targetEmail}:`, err.message);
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
