
import "dotenv/config";

import { ChatGoogle } from "@langchain/google/node";
import readline from "readline/promises";
import { HumanMessage } from "@langchain/core/messages";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const geminiModel = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.7,
});

const message = [];

export async function startChat() {
  try {
    while (true) {
      const userInput = await rl.question("You: ");

      if (userInput.toLowerCase().trim() === "exit") {
        console.log("Chat ended!");
        break;
      }

      message.push(new HumanMessage(userInput));

      const response = await geminiModel.invoke(message);

      message.push(response);

      console.log("AI:", response.content);
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
  } finally {
    rl.close();
  }
}

startChat();
