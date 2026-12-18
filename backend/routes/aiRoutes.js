
const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const Transaction = require("../models/Transaction");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// POST: Ask the SpendWise AI Assistant
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Please enter a question."
      });
    }

    // Get transactions from MongoDB
    const transactions = await Transaction.find()
      .sort({ date: -1 })
      .limit(100);

    // Calculate financial summary
    const income = transactions
      .filter(item => item.type === "income")
      .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
      .filter(item => item.type === "expense")
      .reduce((sum, item) => sum + item.amount, 0);

    const recentTransactions = transactions.map(item => ({
      title: item.title,
      amount: item.amount,
      type: item.type,
      category: item.category,
      date: item.date
    }));

    const financialData = {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      transactions: recentTransactions
    };

    // Ask Groq AI to analyse the financial data
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are SpendWise AI, a friendly personal finance assistant.
          Answer questions using the user's financial data provided below.
          Give clear, practical explanations and use Indian Rupees (₹).
          Do not invent transactions or financial figures.
          If the data does not contain the answer, say so.
          
          User's financial data:
          ${JSON.stringify(financialData)}`
        },
        {
          role: "user",
          content: message
        }
      ],
      model: "openai/gpt-oss-120b"
    });

    res.status(200).json({
      reply: completion.choices[0].message.content
    });

  } catch (error) {
    console.error("AI Assistant Error:", error.message);

    res.status(500).json({
      message: "Unable to get an AI response. Please try again."
    });
  }
});

module.exports = router;
