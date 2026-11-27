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
      pass: process.env.EMAIL_PASS,
    },
  });
}

function getSender() {
  const name = process.env.EMAIL_FROM_NAME || "JobPulse Intelligence";
  const address = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  return `"${name}" <${address}>`;
}

// ── Build one job card ───────────────────────────────────────────
function jobCard(job, index) {
  const skillBadges = (job.matchedSkills || []).slice(0, 6).map(s =>
    `<span style="display:inline-block;background:#f8fafc;color:#334155;border:1px solid #e2e8f0;border-radius:4px;padding:3px 10px;font-size:11.5px;font-weight:500;margin:0 4px 4px 0;font-family:ui-monospace,'Cascadia Code',monospace;">${esc(s)}</span>`
  ).join("");

  const scoreVal = job.matchScore || 0;
  const scoreColor = scoreVal >= 85 ? "#059669" : scoreVal >= 70 ? "#d97706" : "#6366f1";
  const scoreLabel = scoreVal >= 85 ? "Strong Match" : scoreVal >= 70 ? "Good Match" : "Match";
  const numberLabel = String(index + 1).padStart(2, "0");

  // "Why this fits" block — editorial style, no emojis
  let whyBlock = "";
  if (job.whyThisFitsYou && job.whyThisFitsYou.length > 0) {
    const bullets = job.whyThisFitsYou.slice(0, 2).map(b =>
      `<tr>
        <td style="padding:0 0 9px 0;font-size:13px;color:#475569;line-height:1.65;vertical-align:top;">
          <span style="color:#cbd5e1;padding-right:10px;font-size:14px;vertical-align:middle;">&#8212;</span>${esc(b)}
        </td>
      </tr>`
    ).join("");
    whyBlock = `
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;">
      <tr>
        <td style="padding:0 0 10px 0;border-top:1px solid #f1f5f9;">
          &nbsp;
        </td>
      </tr>
      <tr>
        <td style="padding:0 0 10px 0;">
          <span style="font-size:10px;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:#94a3b8;">Why this matches your profile</span>
        </td>
      </tr>
      ${bullets}
    </table>`;
  }

  return `
<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;">
  <tr>
    <td style="padding:26px 30px;background:#ffffff;border:1px solid #eaecf0;border-radius:10px;">

      <!-- Index + Score Row -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:14px;">
        <tr>
          <td>
            <span style="font-size:11px;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:#cbd5e1;">${numberLabel}</span>
          </td>
          <td align="right">
            <span style="font-size:12.5px;font-weight:600;color:${scoreColor};letter-spacing:0.015em;">${scoreLabel}&nbsp;&nbsp;${scoreVal}%</span>
          </td>
        </tr>
      </table>

      <!-- Title + Company -->
      <p style="margin:0 0 5px;font-size:18px;font-weight:700;color:#0f172a;line-height:1.3;letter-spacing:-0.015em;">${esc(job.title)}</p>
      <p style="margin:0 0 20px;font-size:13.5px;color:#64748b;line-height:1.5;">${esc(job.company)}&nbsp;&nbsp;&middot;&nbsp;&nbsp;${esc(job.location)}</p>

      <!-- Meta: salary, source -->
      <table cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
        <tr>
          <td style="padding-right:28px;">
            <p style="margin:0 0 3px;font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#94a3b8;">Compensation</p>
            <p style="margin:0;font-size:13.5px;font-weight:500;color:#1e293b;">${esc(job.salary || "Not specified")}</p>
          </td>
          <td style="padding-right:28px;">
            <p style="margin:0 0 3px;font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#94a3b8;">Source</p>
            <p style="margin:0;font-size:13.5px;font-weight:500;color:#1e293b;">${esc(job.platform)}</p>
          </td>
          ${job.semanticScore ? `<td>
            <p style="margin:0 0 3px;font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#94a3b8;">Semantic Score</p>
            <p style="margin:0;font-size:13.5px;font-weight:500;color:#1e293b;">${job.semanticScore}%</p>
          </td>` : ""}
        </tr>
      </table>

      <!-- Matched Skills -->
      ${skillBadges ? `<p style="margin:0 0 4px;">${skillBadges}</p>` : ""}

      <!-- Why this fits reasoning -->
      ${whyBlock}

      <!-- Apply CTA -->
      <a href="${esc(job.applyLink)}" target="_blank"
         style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;border-radius:7px;padding:11px 26px;font-size:13px;font-weight:600;letter-spacing:0.03em;">
        View &amp; Apply
      </a>

    </td>
  </tr>
</table>`;
}

// ── Full email HTML ──────────────────────────────────────────────
function buildHTML(jobs, userProfile = null) {
  const profile = userProfile || getProfile();
  const userName = profile.name || "there";
  const userSkills = (profile.skills || []).slice(0, 4).join(", ") || "your stack";

  const dateStr = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    timeZone: profile.timezone || "Asia/Kolkata",
  });

  const platforms = [...new Set(jobs.map(j => j.platform))].join(", ");
  const jobCardsHTML = jobs.map((j, i) => jobCard(j, i)).join("\n");
  const topScore = jobs[0]?.matchScore || 0;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>Your job matches for ${dateStr}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:36px 0 60px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;margin:0 auto;">

  <!-- Header -->
  <tr>
    <td style="background:#0f172a;border-radius:12px 12px 0 0;padding:36px 36px 32px;">
      <p style="margin:0 0 20px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#475569;">JobPulse</p>
      <h1 style="margin:0 0 10px;font-size:26px;font-weight:700;color:#f8fafc;line-height:1.25;letter-spacing:-0.02em;">
        ${jobs.length} role${jobs.length === 1 ? "" : "s"} matched your profile today
      </h1>
      <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.6;">${dateStr}&nbsp;&nbsp;&middot;&nbsp;&nbsp;Top match at ${topScore}%</p>
    </td>
  </tr>

  <!-- Greeting -->
  <tr>
    <td style="background:#ffffff;border-left:1px solid #eaecf0;border-right:1px solid #eaecf0;padding:28px 36px 24px;">
      <p style="margin:0 0 14px;font-size:15px;color:#1e293b;line-height:1.65;">
        Hi ${esc(userName)},
      </p>
      <p style="margin:0;font-size:14px;color:#475569;line-height:1.75;">
        We ran your profile against today's remote listings and found ${jobs.length} ${jobs.length === 1 ? "role that aligns" : "roles that align"} with your background in <strong style="color:#1e293b;font-weight:600;">${esc(userSkills)}</strong>. Each listing below is scored and ranked against your verified skill set.
      </p>
    </td>
  </tr>

  <!-- Thin accent line -->
  <tr>
    <td style="border-left:1px solid #eaecf0;border-right:1px solid #eaecf0;">
      <div style="height:3px;background:linear-gradient(90deg,#6366f1,#06b6d4);"></div>
    </td>
  </tr>

  <!-- Job Cards -->
  <tr>
    <td style="background:#f8fafc;border-left:1px solid #eaecf0;border-right:1px solid #eaecf0;padding:24px 24px 12px;">
      ${jobCardsHTML}
    </td>
  </tr>

  <!-- Footer -->
  <tr>
    <td style="background:#ffffff;border:1px solid #eaecf0;border-radius:0 0 12px 12px;padding:24px 36px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td>
            <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:#1e293b;">JobPulse</p>
            <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6;">
              Delivered daily at ${esc(profile.alertTime || "09:00")} (${esc(profile.timezone || "IST")})&nbsp;&nbsp;&middot;&nbsp;&nbsp;Sources: ${esc(platforms)}
            </p>
          </td>
          <td align="right" style="vertical-align:top;">
            <p style="margin:0;font-size:11px;color:#cbd5e1;">Automated digest</p>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding-top:16px;">
            <p style="margin:0;font-size:11.5px;color:#cbd5e1;line-height:1.6;">
              You are receiving this because you configured daily alerts. To change your preferences, update your profile settings in the JobPulse dashboard.
            </p>
          </td>
        </tr>
      </table>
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
  return `JobPulse — ${jobs.length} new matches for ${profile.name || "you"}\n${"─".repeat(50)}\n\n${lines.join("\n")}`;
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
    targetEmail = (targetProfile?.email || "").trim();
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!targetEmail || !emailRegex.test(targetEmail)) {
    const errorMsg = `No valid destination email provided for alert. (Received: "${targetEmail}")`;
    logger.error(`[Email] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  const transporter = createTransporter();
  const dateLabel = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const topMatch = jobs[0]?.matchScore || 0;
  const subject = `${jobs.length} job ${jobs.length === 1 ? "match" : "matches"} for you — ${dateLabel} (top match ${topMatch}%)`;

  try {
    const info = await transporter.sendMail({
      from   : getSender(),
      to     : targetEmail,
      subject,
      text   : buildText(jobs, targetProfile),
      html   : buildHTML(jobs, targetProfile),
    });
    logger.info(`[Email] Sent alert to ${targetEmail} (${targetProfile.name || "User"}) | Message-ID: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error(`[Email] Failed to send to ${targetEmail}:`, err.message);
    throw err;
  }
}

// ── Test-connection helper ───────────────────────────────────────
async function verifyEmailConfig() {
  const transporter = createTransporter();
  await transporter.verify();
  logger.info("[Email] Gmail credentials verified");
}

module.exports = { sendEmailAlert, sendWelcomeEmail, verifyEmailConfig, buildHTML };

// ── Welcome email (sent once on registration) ────────────────────
async function sendWelcomeEmail(user) {
  const { name, email } = user;
  if (!email) {
    logger.warn("[Email] sendWelcomeEmail called without email — skipping");
    return;
  }

  const displayName = name || email.split("@")[0];
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Welcome to JobPulse</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:4px;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="background:#0f172a;padding:36px 48px 32px;">
            <p style="margin:0;font-family:ui-monospace,'Cascadia Code',monospace;font-size:11px;font-weight:500;color:#94a3b8;letter-spacing:0.14em;text-transform:uppercase;">JobPulse</p>
            <h1 style="margin:16px 0 0;font-family:Georgia,serif;font-size:28px;font-weight:400;color:#f8fafc;line-height:1.3;">
              Your account is ready.
            </h1>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:40px 48px 36px;">
            <p style="margin:0 0 20px;font-size:16px;color:#334155;line-height:1.75;">
              Hello ${esc(displayName)},
            </p>
            <p style="margin:0 0 20px;font-size:16px;color:#334155;line-height:1.75;">
              Welcome to JobPulse. Your account has been created and you are now set up to receive autonomous daily job alerts matched directly against your resume and skills.
            </p>

            <!-- Divider -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
              <tr><td style="border-top:1px solid #e2e8f0;"></td></tr>
            </table>

            <p style="margin:0 0 8px;font-family:ui-monospace,'Cascadia Code',monospace;font-size:11px;font-weight:500;color:#64748b;letter-spacing:0.12em;text-transform:uppercase;">What to do next</p>

            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
              <tr>
                <td style="vertical-align:top;padding-right:16px;padding-bottom:18px;">
                  <p style="margin:0;font-family:ui-monospace,'Cascadia Code',monospace;font-size:11px;color:#94a3b8;">01</p>
                  <p style="margin:4px 0 0;font-size:15px;color:#1e293b;font-weight:600;">Upload your resume</p>
                  <p style="margin:4px 0 0;font-size:14px;color:#64748b;line-height:1.6;">Go to Resume &amp; Skills and upload your PDF. The AI parser will extract your skills automatically.</p>
                </td>
              </tr>
              <tr>
                <td style="vertical-align:top;padding-right:16px;padding-bottom:18px;">
                  <p style="margin:0;font-family:ui-monospace,'Cascadia Code',monospace;font-size:11px;color:#94a3b8;">02</p>
                  <p style="margin:4px 0 0;font-size:15px;color:#1e293b;font-weight:600;">Set your alert time</p>
                  <p style="margin:4px 0 0;font-size:14px;color:#64748b;line-height:1.6;">Choose the exact time each day you want your job digest delivered to this inbox. It fires at that minute, every day.</p>
                </td>
              </tr>
              <tr>
                <td style="vertical-align:top;padding-right:16px;padding-bottom:0;">
                  <p style="margin:0;font-family:ui-monospace,'Cascadia Code',monospace;font-size:11px;color:#94a3b8;">03</p>
                  <p style="margin:4px 0 0;font-size:15px;color:#1e293b;font-weight:600;">Check your first digest</p>
                  <p style="margin:4px 0 0;font-size:14px;color:#64748b;line-height:1.6;">At your scheduled time, you will receive a ranked list of roles scored against your exact skill set — no noise, no irrelevant listings.</p>
                </td>
              </tr>
            </table>

            <!-- Divider -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
              <tr><td style="border-top:1px solid #e2e8f0;"></td></tr>
            </table>

            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#0f172a;border-radius:3px;">
                  <a href="http://localhost:5173" target="_blank"
                    style="display:inline-block;padding:13px 28px;font-family:ui-monospace,'Cascadia Code',monospace;font-size:12px;font-weight:600;color:#f8fafc;letter-spacing:0.1em;text-transform:uppercase;text-decoration:none;">
                    Open JobPulse Dashboard
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;padding:24px 48px;border-top:1px solid #e2e8f0;">
            <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6;">
              You are receiving this because you registered at JobPulse with this email address.<br/>
              If this was not you, you can safely ignore this message.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = `Welcome to JobPulse, ${displayName}!\n\nYour account has been created.\n\nNext steps:\n1. Upload your resume in Resume & Skills.\n2. Set your alert time.\n3. Wait for your first daily digest.\n\nOpen dashboard: http://localhost:5173`;

  const transporter = createTransporter();
  try {
    const info = await transporter.sendMail({
      from   : getSender(),
      to     : email,
      subject: `Welcome to JobPulse, ${displayName}`,
      text,
      html,
    });
    logger.info(`[Email] Welcome email sent to ${email} | Message-ID: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error(`[Email] Failed to send welcome email to ${email}: ${err.message}`);
    // non-fatal — registration still succeeds
  }
}
