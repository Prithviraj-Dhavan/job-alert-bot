// ================================================================
//  scripts/testSMS.js
//  Verify your Twilio SMS/WhatsApp config.
//  Usage: node scripts/testSMS.js
// ================================================================

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const { sendSMSAlert, sendWhatsAppAlert } = require("../src/smsService");

const DUMMY = [
  { title: "Full Stack Dev Intern", company: "Murf AI", matchScore: 94, salary: "₹20k/mo", platform: "LinkedIn", applyLink: "https://linkedin.com/jobs" },
  { title: "MERN Stack Fresher",    company: "Naukri Co", matchScore: 88, salary: "₹4 LPA", platform: "Naukri",   applyLink: "https://naukri.com"       },
];

async function main() {
  const hasSMS      = process.env.TWILIO_ACCOUNT_SID && process.env.ALERT_PHONE;
  const hasWhatsApp = process.env.TWILIO_ACCOUNT_SID && process.env.ALERT_WHATSAPP;

  if (!hasSMS && !hasWhatsApp) {
    console.log("\n⚠️  No Twilio credentials found in .env.");
    console.log("    Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM, ALERT_PHONE.\n");
    return;
  }

  if (hasSMS) {
    console.log("\n📱  Sending test SMS...");
    await sendSMSAlert(DUMMY);
    console.log(`✅  SMS sent to ${process.env.ALERT_PHONE}`);
  }

  if (hasWhatsApp) {
    console.log("\n💬  Sending test WhatsApp message...");
    await sendWhatsAppAlert(DUMMY);
    console.log(`✅  WhatsApp sent to ${process.env.ALERT_WHATSAPP || process.env.ALERT_PHONE}`);
  }
  console.log();
}

main().catch(e => { console.error("❌ ", e.message); process.exit(1); });
