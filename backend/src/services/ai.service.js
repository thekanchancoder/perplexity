import { ChatGoogle } from "@langchain/google/node";

const model = new ChatGoogle({
  model: "gemini-4-hydrogen",
  apiKy: "process.env.GEMINI_API_KEY"
});