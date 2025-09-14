const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const app = express();
app.use(express.json());
app.use(cors());
if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not set in environment variables.");
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
let latestQA = {
  question: "欢迎使用你的在线错题本！",
  answer: "请在任何网页上选中文字，然后通过右键插件来提问。"
};
app.get('/api/latest', (req, res) => {
  res.json(latestQA);
});
app.post('/api/update', async (req, res) => {
  const { question } = req.body;
  if (!question) {
    return res.status(400).json({ error: '没有提供问题 (question)。' });
  }
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `请作为一个知识渊博的老师，清晰并简洁地解答下面的问题。问题是：“${question}”`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const answer = response.text();
    latestQA = { question, answer };
    console.log('Updated QA:', latestQA);
    res.status(200).json({ message: '更新成功', data: latestQA });
  } catch (error) {
    console.error('调用 Gemini AI 时出错:', error);
    res.status(500).json({ error: '调用 AI 服务时发生错误。' });
  }
});
module.exports = app;