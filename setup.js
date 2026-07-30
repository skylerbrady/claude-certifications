import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import fs from "fs";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const model = "claude-haiku-4-5-20251001";

function addUserMessage(messages, text) {
  messages.push({ role: "user", content: text });
}

function addAssistantMessage(messages, text) {
  messages.push({ role: "assistant", content: text });
}

async function chat(
  messages,
  system = null,
  temperature = 1.0,
  stopSequences = [],
) {
  const params = {
    model: model,
    max_tokens: 1000,
    messages: messages,
    temperature: temperature,
  };

  if (system) {
    params.system = system;
  }
  if (stopSequences.length) {
    params.stop_sequences = stopSequences;
  }

  const response = await client.messages.create(params);
  return response.content[0].text;
}

async function generateDataset() {
  const prompt = `
Generate an evaluation dataset for a prompt evaluation. The dataset will be used to evaluate prompts that generate Python, JSON, or Regex specifically for AWS-related tasks. Generate an array of JSON objects, each representing task that requires Python, JSON, or a Regex to complete.

Example output:
\`\`\`json
[
  {
    "task": "Description of task",
  },
  ...additional
]
\`\`\`

* Focus on tasks that can be solved by writing a single Python function, a single JSON object, or a single regex
* Focus on tasks that do not require writing much code

Please generate 3 objects.
`;

  const messages = [];
  addUserMessage(messages, prompt);
  addAssistantMessage(messages, "```json");

  const text = await chat(messages, null, 1.0, ["```"]);
  return JSON.parse(text);
}

// Run it and see what we get
const dataset = await generateDataset();
console.log(dataset);

// Save the dataset to a file
fs.writeFileSync("dataset.json", JSON.stringify(dataset, null, 2));
