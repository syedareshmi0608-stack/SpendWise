const express = require("express");
const router = express.Router();

const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

// All routes below require authentication
router.use(authMiddleware);

// GET: Fetch all transactions for the authenticated user
router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.userId }).sort({ date: -1 });
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add a new transaction for the authenticated user
router.post("/", async (req, res) => {
  try {
    const { title, amount, type, category, date } = req.body;

    if (!title || amount === undefined || !type || !category) {
      return res.status(400).json({
        message: "Please provide all required fields."
      });
    }

    const newTransaction = new Transaction({
      userId: req.userId,
      title,
      amount,
      type,
      category,
      date
    });

    const savedTransaction = await newTransaction.save();
    res.status(201).json(savedTransaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE: Remove a transaction (only the owner can delete)
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Find and delete only if the owner matches
    const deleted = await Transaction.findOneAndDelete({ _id: id, userId: req.userId });

    if (!deleted) {
      // Either no document found or user is not the owner
      return res.status(404).json({ message: "Transaction not found or you are not the owner." });
    }

    res.status(204).send(); // No Content
  } catch (error) {
    // Handle invalid ObjectId format or other errors
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid transaction ID." });
    }
    console.error("Delete error:", error.message);
    res.status(500).json({ message: "Server error while deleting transaction." });
  }
});

module.exports = router;