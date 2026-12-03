
import "dotenv/config";

import { ChatGoogle } from "@langchain/google/node";
import readline from "readline/promises";
import { HumanMessage} from "@langchain/core/messages";
import { tool,createAgent } from "langchain"
import {sendEmail} from "./mail.service.js"
import * as z from "zod"


const emailTool = tool (
  sendEmail,
  {name:"emailTool",
    description:"use this tool to send an email.",
    schema: z.object({
 to:z.string().describe("the recipient's email address ")   ,
 html:z.string().describe("the html content of the email ") ,
 subject:z.string().describe("the subject of the email")
    })

  }

)




const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const geminiModel = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.7,
});


const agent = createAgent({
  model: geminiModel,
  tools:[emailTool]
})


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

      const response = await agent.invoke({messages: message});
  const lastMessage = response.messages.at(-1);
      message.push(lastMessage);
      

       console.log("AI:", lastMessage.content);
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
  } finally {
    rl.close();
  }
}

startChat();
