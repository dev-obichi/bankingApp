// controllers/transferCntroller.js

import mongoose from "mongoose";
import Account from "../Model/accounts.js";
import Transaction from "../Model/transactions.js";
import { nameEnquiry, transferFunds } from "../NibssAdapter/nibssServices.js";
import { sendTransactionAlert } from "../utilities/mailer.js";

await sendTransactionAlert({
  email: user.email,
  firstName: user.firstName,
  type: "debit",
  amount: 5000,
  balanceBefore: 20000,
  balanceAfter: 15000,
  narration: "Transfer to John",
  reference: transaction.reference,
  date: transaction.createdAt
});

export const transfer = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user.id;
    const { to, amount } = req.body;

    //  Get sender account
    const senderAccount = await Account.findOne({ user: userId }).session(session);

    if (!senderAccount) {
      throw new Error("Sender account not found");
    }

    // Validate balance
    if (senderAccount.balance < amount) {
      return res.status(400).json({
        status: "error",
        message: "Insufficient balance"
      });
    }

    // Name Enquiry
    const enquiry = await nameEnquiry(to);

    if (!enquiry || enquiry.status !== "success") {
      throw new Error("Invalid destination account");
    }

    const accountName = enquiry?.accountName;

    // Call NIBSS Transfer
    const transferResponse = await transferFunds({
      from: senderAccount.accountNumber,
      to,
      amount
    });

    if (transferResponse.status !== "success") {
      throw new Error("Transfer failed");
    }

    //  Debit sender
    senderAccount.balance -= amount;
    await senderAccount.save({ session });

    //  Commit transaction
    await session.commitTransaction();

    //  Log transaction

    const transaction = await Transaction.create({
        user: userId,
        fromAccount: senderAccount.accountNumber,
        toAccount: to,
        amount,
        type: "debit",
        status: "Success",
        reference: transferResponse.reference,
        rawResponse: transferResponse
      }, { session });

    return res.status(200).json({
      status: "success",
      message: "Transfer successful",
      data: {
        to,
        accountName,
        amount
      }
    });

  } catch (error) {
    await session.abortTransaction();

    return res.status(500).json({
      status: "error",
      message: error.message
    });
  } finally {
    session.endSession();
  }
};