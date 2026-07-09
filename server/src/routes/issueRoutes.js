const express = require("express");
const router = express.Router();
const issueController = require("../controllers/issueController");

router.post("/", issueController.createIssue);
router.get("/", issueController.getIssues);
router.patch("/:id/status", issueController.updateStatus);

module.exports = router;

