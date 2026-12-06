const { GoogleGenAI } = require("@google/genai");

const makeAI = () => new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "v1beta",
  },
});

exports.generateTasks = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing from backend .env");
    }

    const { projectDescription, taskCount = 5 } = req.body;

    if (
      !projectDescription ||
      typeof projectDescription !== "string" ||
      projectDescription.trim().length < 10
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid project description.",
      });
    }

    const count = Math.min(Math.max(Number(taskCount) || 5, 1), 10);

    const prompt = `
You are Pulsework AI, an intelligent productivity assistant.

Generate exactly ${count} actionable tasks for this project:

${projectDescription.trim()}

Return only valid JSON:
{
  "tasks": [
    {
      "title": "Task title",
      "description": "Task description",
      "priority": "High",
      "estimatedDuration": "2 hours"
    }
  ]
}

Priority must be High, Medium or Low.
Avoid duplicate tasks.
`;

    const response = await makeAI().models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.4,
      },
    });

    if (!response.text) {
      throw new Error("Gemini returned an empty response.");
    }

    const result = JSON.parse(response.text);

    if (!Array.isArray(result.tasks)) {
      throw new Error("Invalid task response from Gemini.");
    }

    return res.status(200).json({
      success: true,
      message: "AI tasks generated successfully",
      tasks: result.tasks,
    });
  } catch (error) {
    console.error("GEMINI ERROR:", error.message);
    console.error("GEMINI ERROR STATUS:", error.status || "Unknown");

    return res.status(500).json({
      success: false,
      message: "Unable to generate tasks.",
    });
  }
};
