import "dotenv/config";
import express from "express";
import { serve } from "inngest/express";
import { functions } from "./inngest/index.js";
import { inngest } from "./inngest/index.js";

const app = express();
app.use(express.json());
app.use("/api/inngest", serve({ client: inngest, functions }));

app.get("/", (req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Report Generator</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        font-family: Arial, sans-serif;
        background: #ffffff;
        color: #450a0a;
      }
      main {
        width: min(520px, calc(100% - 32px));
        padding: 32px;
        border-radius: 12px;
        background: #ffffff;
        box-shadow: 0 8px 30px rgba(127, 29, 29, 0.12);
      }
      h1 { margin: 0 0 20px; font-size: 28px; }
      textarea {
        width: 100%;
        min-height: 140px;
        margin-bottom: 12px;
        padding: 12px;
        resize: vertical;
        border: 1px solid #fecaca;
        border-radius: 8px;
        font: inherit;
        background: #ffffff;
        color: #450a0a;
      }
      textarea:focus { outline: 2px solid #dc2626; border-color: transparent; }
      button {
        width: 100%;
        padding: 12px;
        border: 0;
        border-radius: 8px;
        background: #dc2626;
        color: #ffffff;
        font: inherit;
        font-weight: bold;
        cursor: pointer;
      }
      button:disabled { cursor: wait; opacity: 0.7; }
      #status { min-height: 20px; margin: 12px 0 0; }
    </style>
  </head>
  <body>
    <main>
      <h1>AI Report Generator</h1>
      <form id="report-form">
        <textarea id="text" name="text" placeholder="Describe the report you want..." required></textarea>
        <button type="submit">Generate Report</button>
        <p id="status" role="status"></p>
      </form>
    </main>
    <script>
      const form = document.querySelector("#report-form");
      const text = document.querySelector("#text");
      const status = document.querySelector("#status");
      const button = form.querySelector("button");

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        button.disabled = true;
        status.textContent = "Generating...";

        try {
          const response = await fetch("/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: text.value })
          });
          const data = await response.json();
          status.textContent = data.message || "Report requested.";
          if (response.ok) text.value = "";
        } catch {
          status.textContent = "Could not request the report.";
        } finally {
          button.disabled = false;
        }
      });
    </script>
  </body>
</html>`);
});

app.post("/generate", async (req, res) => {
  const response = await inngest
    .send({
      name: "generate/report",
      data: {
        text: req.body.text,
      },
    })
    .catch((err) => console.log(err));
  res.json({
    message: "Success, you will receive the report through email",
  });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
