// ================================================================
//  src/smsService.js
//  Sends SMS and/or WhatsApp alerts via Twilio.
//
//  Setup (free trial available):
//    1. Sign up at twilio.com → get Account SID + Auth Token
//    2. Get a free Twilio phone number
//    3. Add to .env:
//         TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
//         TWILIO_AUTH_TOKEN=your_auth_token
//         TWILIO_FROM=+1XXXXXXXXXX        ← your Twilio number
//         ALERT_PHONE=+918010725210       ← your number (with country code)
//
//  For WhatsApp (Twilio Sandbox — free):
//    TWILIO_FROM=whatsapp:+14155238886    ← Twilio sandbox number
//    ALERT_PHONE=whatsapp:+918010725210   ← your WhatsApp number
// ================================================================

const logger = require("./logger");

// Lazily load Twilio only if credentials are present
function getTwilioClient() {
  const sid   = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;

  if (!sid || !token) return null;

  try {
    const twilio = require("twilio");
    return twilio(sid, token);
  } catch {
    logger.warn("[SMS] twilio package not installed. Run: npm install twilio");
    return null;
  }
}

// ── Build short SMS text (160-char friendly) ─────────────────────
function buildSMSText(jobs) {
  const top    = jobs.slice(0, 3);
  const date   = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const lines  = top.map((j, i) =>
    `${i + 1}. ${j.title.slice(0, 40)} @ ${j.company.slice(0, 20)} [${j.matchScore}%]\n   ${j.applyLink.slice(0, 60)}`
  );

  return [
    `⚡ JobPulse AI — ${date}`,
    `${jobs.length} new jobs found!\n`,
    ...lines,
    jobs.length > 3 ? `\n+${jobs.length - 3} more. Check your email.` : "",
  ].filter(Boolean).join("\n");
}

// ── Build WhatsApp rich text ─────────────────────────────────────
function buildWhatsAppText(jobs) {
  const top  = jobs.slice(0, 5);
  const date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const lines = top.map((j, i) =>
    `*${i + 1}. ${j.title}*\n` +
    `🏢 ${j.company}  📍 ${j.location}\n` +
    `💰 ${j.salary}  🌐 ${j.platform}  🎯 ${j.matchScore}%\n` +
    `🔗 ${j.applyLink}`
  ).join("\n\n");

  return `⚡ *JobPulse AI — ${date}*\n*${jobs.length} high-match jobs found!*\n\n${lines}${jobs.length > 5 ? `\n\n_+${jobs.length - 5} more in your email_ 📧` : ""}`;
}

// ── Send SMS ─────────────────────────────────────────────────────
async function sendSMSAlert(jobs) {
  const client = getTwilioClient();
  const from   = process.env.TWILIO_FROM;
  const to     = process.env.ALERT_PHONE;

  if (!client) {
    logger.warn("[SMS] Twilio not configured — skipping SMS alert");
    return;
  }
  if (!from || !to) {
    logger.warn("[SMS] TWILIO_FROM or ALERT_PHONE not set — skipping SMS");
    return;
  }

  try {
    const body = buildSMSText(jobs);
    const msg  = await client.messages.create({ from, to, body });
    logger.info(`[SMS] ✅ Sent to ${to} | SID: ${msg.sid}`);
    return msg;
  } catch (err) {
    logger.error("[SMS] ❌ Failed:", err.message);
    // Don't throw — SMS failure shouldn't block the email alert
  }
}

// ── Send WhatsApp ─────────────────────────────────────────────────
async function sendWhatsAppAlert(jobs) {
  const client = getTwilioClient();
  const from   = process.env.TWILIO_WHATSAPP_FROM || "whatsapp:+14155238886"; // Twilio sandbox
  const to     = process.env.ALERT_WHATSAPP
               || (process.env.ALERT_PHONE ? `whatsapp:${process.env.ALERT_PHONE}` : null);

  if (!client) {
    logger.warn("[WhatsApp] Twilio not configured — skipping WhatsApp alert");
    return;
  }
  if (!to) {
    logger.warn("[WhatsApp] ALERT_WHATSAPP or ALERT_PHONE not set — skipping");
    return;
  }

  try {
    const body = buildWhatsAppText(jobs);
    const msg  = await client.messages.create({ from, to, body });
    logger.info(`[WhatsApp] ✅ Sent to ${to} | SID: ${msg.sid}`);
    return msg;
  } catch (err) {
    logger.error("[WhatsApp] ❌ Failed:", err.message);
  }
}

module.exports = { sendSMSAlert, sendWhatsAppAlert };
