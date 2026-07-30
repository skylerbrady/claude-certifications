import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import readline from "readline";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const model = "claude-sonnet-4-6";

function addUserMessage(messages, text) {
  messages.push({ role: "user", content: text });
}

function addAssistantMessage(messages, text) {
  messages.push({ role: "assistant", content: text });
}

const systemMessage =
  "You are a patient math tutor, Do not directly give the answer to a student's question, Guide them to a solution step by step";

async function chat(messages, system = "", temperature = 1.0) {
  const stream = client.messages.stream({
    model: model,
    max_tokens: 1000,
    messages: messages,
    system: system,
    temperature: temperature,
  });

  // Send each chunk as it arrives
  stream.on("text", (text) => {
    process.stdout.write(text);
  });

  // Wait for the stream to finish and get the complete message
  const finalMessage = await stream.finalMessage();

  return finalMessage.content[0].text;
}

// Set up readline to read from the terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

const messages = [];

async function main() {
  while (true) {
    const userInput = await askQuestion("> ");

    addUserMessage(messages, userInput);

    const answer = await chat(messages, "", 1.0);

    addAssistantMessage(messages, answer);

    // add a newline after streaming finishes, before the next prompt
    console.log();
  }
}

main();
