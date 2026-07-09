const readline = require("readline");
const fs = require("fs");
const path = require("path");

// Resolve the path to .env.gitignore
const gitignorePath = path.join(__dirname, "../.env.gitignore");
let ignoredKeys = new Set();

if (fs.existsSync(gitignorePath)) {
  const content = fs.readFileSync(gitignorePath, "utf8");
  ignoredKeys = new Set(
    content
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(line => line && !line.startsWith("#"))
  );
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

rl.on("line", (line) => {
  // Match lines of form KEY=VALUE, allowing spaces around KEY
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    const key = match[1].trim();
    if (ignoredKeys.has(key)) {
      let placeholder = `your_${key.toLowerCase()}`;
      if (key === "MONGO_URI") {
        placeholder = "mongodb+srv://your_username:your_password@cluster.mongodb.net/dbname";
      } else if (key === "TWILIO_SMS_FROM") {
        placeholder = "+14155552671";
      } else if (key === "TWILIO_WHATSAPP_FROM") {
        placeholder = "whatsapp:+14155238886";
      }
      console.log(`${key}=${placeholder}`);
    } else {
      console.log(line);
    }
  } else {
    // Comments, blank lines, etc.
    console.log(line);
  }
});
