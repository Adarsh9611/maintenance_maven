const issueService = require("../services/issueService");

exports.createIssue = async (req, res, next) => {
  try {
    const issue = await issueService.createIssue(req.body);
    res.status(201).json({ success: true, data: issue });
  } catch (err) {
    next(err);
  }
};

exports.getIssues = async (req, res, next) => {
  try {
    const issues = await issueService.listIssues(req.query);
    res.json({ success: true, data: issues });
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const issue = await issueService.updateIssueStatus(
      req.params.id,
      req.body.status,
      req.body.resolutionNotes
    );
    res.json({ success: true, data: issue });
  } catch (err) {
    next(err);
  }
};

