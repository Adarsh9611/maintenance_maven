const Issue = require("../models/Issue");
const Location = require("../models/Location");
const Worker = require("../models/Worker");
const { sendIssueNotification } = require("./notificationService");

async function createIssue(data) {
  const { qrId, locationName, issueType, description, reportedBy, contact, priority } = data;

  if (!qrId && !locationName) {
    throw new Error("Location is required: provide either qrId (QR scan) or locationName (manual entry)");
  }

  let location;

  if (qrId) {
    // QR scan flow — look up by QR code, auto-create if it's a new room
    location = await Location.findOne({ qrId });
    if (!location) {
      location = await Location.create({
        qrId,
        name: qrId,
      });
    }
  } else {
    // Manual entry flow — look up by name, auto-create if it doesn't exist yet
    location = await Location.findOne({ name: locationName });
    if (!location) {
      const generatedQrId = `manual-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      location = await Location.create({
        name: locationName,
        qrId: generatedQrId,
      });
    }
  }

  // Auto-assign a worker (random among active workers with a phone number)
  const workerQuery = { isActive: true, phone: { $ne: "" } };
  const workerCount = await Worker.countDocuments(workerQuery);
  let assignedWorkerId = null;
  if (workerCount > 0) {
    const skip = Math.floor(Math.random() * workerCount);
    const worker = await Worker.findOne(workerQuery).skip(skip).select("_id");
    assignedWorkerId = worker ? worker._id : null;
  }

  const issue = await Issue.create({
    locationId: location._id,
    issueType,
    description,
    reportedBy,
    contact,
    priority,
    assignedWorkerId,
  });

  sendIssueNotification(issue).catch((err) =>
    console.error("Notification error:", err.message)
  );

  return issue;
}

async function listIssues(filters = {}) {
  const query = {};
  if (filters.status) query.status = filters.status;

  return Issue.find(query)
    .populate("locationId")
    .populate("assignedWorkerId")
    .sort({ createdAt: -1 });
}

async function updateIssueStatus(id, status, resolutionNotes) {
  const update = { status };
  if (status === "resolved") {
    update.resolvedAt = new Date();
  }
  if (resolutionNotes) update.resolutionNotes = resolutionNotes;

  return Issue.findByIdAndUpdate(id, update, { new: true });
}

module.exports = {
  createIssue,
  listIssues,
  updateIssueStatus,
};

