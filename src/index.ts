import "dotenv/config";
import express from "express";
import { serve } from "inngest/express";
import { functions } from "./inngest/index.js";
import { inngest } from "./inngest/index.js";

const app = express();
app.use(express.json());
app.use("/api/inngest", serve({ client: inngest, functions }));

app.get("/", (req, res) => {
  res.send("Hello, World!");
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
