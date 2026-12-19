import { Inngest } from "inngest";
import { gemini } from "@inngest/ai/models";
import { parse } from "node-html-parser";
import { generatePdf } from "../generate.js";
import { writeFile } from "node:fs/promises";

export const inngest = new Inngest({ id: "ai-report-generator" });

export const geminiModel = gemini({
  model: "gemini-3.8-flash",
  apiKey: process.env.GEMINI_API_KEY as string,
});

const generate = inngest.createFunction(
  {
    id: "generate-report",
    triggers: [{ event: "generate/report" }],
  },
  async ({ event, step }) => {
    const generatedContent = await step.ai.infer("generate", {
      model: geminiModel,
      body: {
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Generate a professional report based on the ${event.data.text}.

                      Return the report in html format dont use line break(backslash n).
                          Use:
- A clear title
- Logical headings and subheadings
- Bullet points where appropriate
- Tables when useful
- A conclusion

Return only the report, without introductory commentary.`,
              },
            ],
          },
        ],
      },
    });
    // @ts-ignore
    const result = generatedContent!.candidates[0].content.parts[0].text;
    const report = await generatePdf(result);
    await writeFile("./report.pdf", report);

    return result;
  },
);

export const functions = [generate];
