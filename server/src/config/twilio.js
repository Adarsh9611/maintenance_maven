// src/config/twilio.js

const Twilio = require("twilio");

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

let client = null;
if (accountSid && authToken) {
  client = new Twilio(accountSid, authToken);
}

module.exports = client;