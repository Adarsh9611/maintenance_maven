const twilioClient = require("../config/twilio");
const Location = require("../models/Location");
const Worker = require("../models/Worker");

const SMS_FROM = process.env.TWILIO_SMS_FROM;

async function sendIssueNotification(issue) {
  // If Twilio is not configured, just skip quietly
  if (!twilioClient || !SMS_FROM) {
    console.warn(
      "[notificationService] Twilio client or SMS_FROM not configured. Skipping SMS send."
    );
    return;
  }

  try {
    const location = await Location.findById(issue.locationId);
    if (!location) {
      console.warn(
        `[notificationService] No location found for issue ${issue._id}. Skipping SMS.`
      );
      return;
    }

    let worker = null;

    if (issue.assignedWorkerId) {
      worker = await Worker.findById(issue.assignedWorkerId);
    } else if (location.assignedWorker) {
      worker = await Worker.findById(location.assignedWorker);
    }

    if (!worker || !worker.phone) {
      console.warn(
        `[notificationService] No worker with phone assigned for issue ${issue._id}. Skipping SMS.`
      );
      return;
    }

    const reportedAt = issue.reportedAt
      ? new Date(issue.reportedAt).toLocaleString()
      : "Unknown time";

    const body = `New maintenance issue reported:

Location: ${location.name}
Issue: ${issue.issueType}
Priority: ${issue.priority}
Reported at: ${reportedAt}`;

    const msg = await twilioClient.messages.create({
      from: SMS_FROM,
      to: worker.phone,
      body,
    });

    console.log("[notificationService] SMS sent, SID:", msg.sid);
  } catch (err) {
    console.error("[notificationService] Failed to send SMS:", err);
  }
}

module.exports = { sendIssueNotification };

