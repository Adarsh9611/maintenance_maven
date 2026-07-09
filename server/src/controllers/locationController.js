const Location = require("../models/Location");

exports.getByQrId = async (req, res, next) => {
  try {
    const { qrId } = req.params;
    const location = await Location.findOne({ qrId });
    if (!location) {
      return res.status(404).json({ success: false, message: "Not found" });
    }
    res.json({ success: true, data: location });
  } catch (err) {
    next(err);
  }
};

