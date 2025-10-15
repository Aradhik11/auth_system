const Joi = require('joi');
const mongoose = require('mongoose');
const User = require('../models/User');
const Wallet = require('../models/Wallet');
const Transaction = require('../models/Transaction');

const amountSchema = Joi.object({
  amount: Joi.number().positive().required()
});

const transferSchema = Joi.object({
  toEmail: Joi.string().email().required(),
  amount: Joi.number().positive().required()
});

const fundWallet = async (req, res) => {
  try {
    const { error } = amountSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { amount } = req.body;
    const wallet = await Wallet.findOne({ userId: req.user._id });
    
    wallet.balance += amount;
    await wallet.save();

    await new Transaction({
      toUserId: req.user._id,
      amount,
      type: 'fund'
    }).save();

    res.json({ balance: wallet.balance });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const transferFunds = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { error } = transferSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { toEmail, amount } = req.body;
    
    const toUser = await User.findOne({ email: toEmail });
    if (!toUser) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    if (toUser._id.equals(req.user._id)) {
      return res.status(400).json({ error: 'Cannot transfer to yourself' });
    }

    const fromWallet = await Wallet.findOne({ userId: req.user._id }).session(session);
    const toWallet = await Wallet.findOne({ userId: toUser._id }).session(session);

    if (fromWallet.balance < amount) {
      return res.status(400).json({ error: 'Insufficient funds' });
    }

    fromWallet.balance -= amount;
    toWallet.balance += amount;

    await fromWallet.save({ session });
    await toWallet.save({ session });

    await new Transaction({
      fromUserId: req.user._id,
      toUserId: toUser._id,
      amount,
      type: 'transfer'
    }).save({ session });

    await session.commitTransaction();
    res.json({ balance: fromWallet.balance });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: 'Server error' });
  } finally {
    session.endSession();
  }
};

const withdrawFunds = async (req, res) => {
  try {
    const { error } = amountSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { amount } = req.body;
    const wallet = await Wallet.findOne({ userId: req.user._id });

    if (wallet.balance < amount) {
      return res.status(400).json({ error: 'Insufficient funds' });
    }

    wallet.balance -= amount;
    await wallet.save();

    await new Transaction({
      fromUserId: req.user._id,
      amount,
      type: 'withdraw'
    }).save();

    res.json({ balance: wallet.balance });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

const getBalance = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ userId: req.user._id });
    res.json({ balance: wallet.balance });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { fundWallet, transferFunds, withdrawFunds, getBalance };