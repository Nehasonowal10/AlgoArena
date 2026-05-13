const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const dotenv = require("dotenv");

const {
  GoogleGenerativeAI,
} = require("@google/generative-ai");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Gemini Setup
const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

// Temp folder
const dir = path.join(__dirname, "temp");

if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir);
}

// Run Code Route
app.post("/run", (req, res) => {
  const { code, input } = req.body;

  const fileId = uuidv4();

  const filePath = path.join(
    dir,
    `${fileId}.js`
  );

  fs.writeFileSync(filePath, code);

  exec(
    `echo "${input}" | node ${filePath}`,
    (error, stdout, stderr) => {
      if (error) {
        return res.json({
          output: error.message,
        });
      }

      if (stderr) {
        return res.json({
          output: stderr,
        });
      }

      res.json({
        output: stdout,
      });
    }
  );
});

// AI Chat Route
app.post("/chat", async (req, res) => {
  try {
    const {
      prompt,
      code,
      testcases,
    } = req.body;

    const fullPrompt = `
You are an expert DSA coding mentor.

User Question:
${prompt}

Current Code:
${code}

Testcases:
${JSON.stringify(testcases, null, 2)}

Help the user:
- explain bugs
- explain logic
- explain time complexity
- suggest optimizations
- give hints instead of full solutions unless necessary
`;

    const result =
      await model.generateContent(
        fullPrompt
      );

    const response =
      result.response.text();

    res.json({
      reply: response,
    });

  } catch (err) {
    console.log(err);

    res.json({
      reply: "AI Error",
    });
  }
});

app.listen(5000, () => {
  console.log(
    "Server running on port 5000"
  );
});