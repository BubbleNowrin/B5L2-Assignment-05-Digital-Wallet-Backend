import { Transaction } from "../transaction/transaction.model";
import { User } from "../user/user.model";
import { WalletListResponse, WalletResponse } from "./wallet.interface";
import { Wallet } from "./wallet.model";

export const getWallet = async (userId: string): Promise<WalletResponse> => {
  const wallet = await Wallet.findOne({ userId }).populate(
    "userId",
    "name email phone"
  );

  if (!wallet) {
    throw new Error("Account not found");
  }

  return {
    success: true,
    message: "Account details retrieved successfully",
    data: { wallet },
  };
};

export const addMoney = async (
  userId: string,
  amount: number
): Promise<WalletResponse> => {
  const wallet = await Wallet.findOne({ userId });

  if (!wallet) {
    throw new Error("Account not found");
  }

  if (wallet.isBlocked) {
    throw new Error("Account is suspended. Cannot perform transactions.");
  }

  // Add money to wallet
  await wallet.addMoney(amount);

  // Create transaction record
  const transaction = new Transaction({
    type: "deposit",
    amount,
    fee: 0, // No fee for deposits
    commission: 0,
    fromWalletId: wallet._id,
    fromUserId: userId,
    initiatedBy: userId,
    status: "completed",
    description: `Added ৳${amount} to account`,
  });

  await transaction.save();

  return {
    success: true,
    message: `Successfully added ৳${amount} to account`,
    data: { wallet },
  };
};

export const withdrawMoney = async (
  userId: string,
  amount: number
): Promise<WalletResponse> => {
  const wallet = await Wallet.findOne({ userId });

  if (!wallet) {
    throw new Error("Account not found");
  }

  if (wallet.isBlocked) {
    throw new Error("Account is suspended. Cannot perform transactions.");
  }

  if (!wallet.canPerformTransaction(amount)) {
    throw new Error("Insufficient balance");
  }

  // Withdraw money from wallet
  await wallet.withdrawMoney(amount);

  // Create transaction record
  const transaction = new Transaction({
    type: "withdraw",
    amount,
    fee: 0, // No fee for withdrawals
    commission: 0,
    fromWalletId: wallet._id,
    fromUserId: userId,
    initiatedBy: userId,
    status: "completed",
    description: `Withdrew ৳${amount} from account`,
  });

  await transaction.save();

  return {
    success: true,
    message: `Successfully withdrew ৳${amount} from account`,
    data: { wallet },
  };
};

export const sendMoney = async (
  fromUserId: string,
  toUserId: string,
  amount: number
): Promise<WalletResponse> => {
  // Validate recipient
  if (fromUserId === toUserId) {
    throw new Error("Cannot transfer money to your own account");
  }

  const recipient = await User.findById(toUserId);
  if (!recipient || recipient.role !== "user") {
    throw new Error("Invalid recipient. Only customers can receive money.");
  }

  const fromWallet = await Wallet.findOne({ userId: fromUserId });
  const toWallet = await Wallet.findOne({ userId: toUserId });

  if (!fromWallet || !toWallet) {
    throw new Error("Account not found");
  }

  if (fromWallet.isBlocked || toWallet.isBlocked) {
    throw new Error("Account is suspended. Cannot perform transactions.");
  }

  if (!fromWallet.canPerformTransaction(amount)) {
    throw new Error("Insufficient balance");
  }

  // Calculate fee (1% of amount)
  const fee = Math.ceil(amount * 0.01);
  const totalAmount = amount + fee;

  if (!fromWallet.canPerformTransaction(totalAmount)) {
    throw new Error("Insufficient balance to cover amount and fee");
  }

  // Perform transfer
  await fromWallet.transferMoney(totalAmount);
  await toWallet.addMoney(amount);

  // Create transaction record
  const transaction = new Transaction({
    type: "transfer",
    amount,
    fee,
    commission: 0,
    fromWalletId: fromWallet._id,
    toWalletId: toWallet._id,
    fromUserId,
    toUserId,
    initiatedBy: fromUserId,
    status: "completed",
    description: `Transferred ৳${amount} to ${recipient.name}`,
  });

  await transaction.save();

  return {
    success: true,
    message: `Successfully transferred ৳${amount} to ${recipient.name}`,
    data: { wallet: fromWallet },
  };
};

export const cashIn = async (
  agentId: string,
  userId: string,
  amount: number
): Promise<WalletResponse> => {
  const agent = await User.findById(agentId);
  const user = await User.findById(userId);

  if (!agent || agent.role !== "agent") {
    throw new Error("Invalid merchant");
  }

  if (!user || user.role !== "user") {
    throw new Error("Invalid customer. Only customers can receive payments.");
  }

  const userWallet = await Wallet.findOne({ userId });

  if (!userWallet) {
    throw new Error("Customer account not found");
  }

  if (userWallet.isBlocked) {
    throw new Error(
      "Customer account is suspended. Cannot perform transactions."
    );
  }

  // Add money to user wallet
  await userWallet.addMoney(amount);

  // Calculate commission (0.5% of amount)
  const commission = Math.ceil(amount * 0.005);

  // Create transaction record
  const transaction = new Transaction({
    type: "cash-in",
    amount,
    fee: 0,
    commission,
    fromWalletId: userWallet._id,
    toWalletId: userWallet._id,
    fromUserId: userId,
    toUserId: userId,
    initiatedBy: agentId,
    status: "completed",
    description: `Merchant ${agent.name} processed payment of ৳${amount} to customer account`,
  });

  await transaction.save();

  return {
    success: true,
    message: `Successfully processed payment of ৳${amount} to customer account`,
    data: { wallet: userWallet },
  };
};

export const cashOut = async (
  agentId: string,
  userId: string,
  amount: number
): Promise<WalletResponse> => {
  const agent = await User.findById(agentId);
  const user = await User.findById(userId);

  if (!agent || agent.role !== "agent") {
    throw new Error("Invalid merchant");
  }

  if (!user || user.role !== "user") {
    throw new Error(
      "Invalid customer. Only customers can perform withdrawals."
    );
  }

  const userWallet = await Wallet.findOne({ userId });

  if (!userWallet) {
    throw new Error("Customer account not found");
  }

  if (userWallet.isBlocked) {
    throw new Error(
      "Customer account is suspended. Cannot perform transactions."
    );
  }

  if (!userWallet.canPerformTransaction(amount)) {
    throw new Error("Insufficient balance");
  }

  // Withdraw money from user wallet
  await userWallet.withdrawMoney(amount);

  // Calculate commission (0.5% of amount)
  const commission = Math.ceil(amount * 0.005);

  // Create transaction record
  const transaction = new Transaction({
    type: "cash-out",
    amount,
    fee: 0,
    commission,
    fromWalletId: userWallet._id,
    toWalletId: userWallet._id,
    fromUserId: userId,
    toUserId: userId,
    initiatedBy: agentId,
    status: "completed",
    description: `Merchant ${agent.name} processed withdrawal of ৳${amount} from customer account`,
  });

  await transaction.save();

  return {
    success: true,
    message: `Successfully processed withdrawal of ৳${amount} from customer account`,
    data: { wallet: userWallet },
  };
};

export const getAllWallets = async (
  query: any
): Promise<WalletListResponse> => {
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = query;
  const skip = (page - 1) * limit;

  const sortOptions: any = {};
  sortOptions[sortBy] = sortOrder === "desc" ? -1 : 1;

  const wallets = await Wallet.find()
    .populate("userId", "name email phone role")
    .sort(sortOptions)
    .skip(skip)
    .limit(limit);

  const total = await Wallet.countDocuments();

  return {
    success: true,
    message: "Accounts retrieved successfully",
    data: {
      wallets,
      total,
      page,
      limit,
    },
  };
};

export const toggleWalletBlock = async (
  walletId: string
): Promise<WalletResponse> => {
  const wallet = await Wallet.findById(walletId);

  if (!wallet) {
    throw new Error("Account not found");
  }

  wallet.isBlocked = !wallet.isBlocked;
  await wallet.save();

  const status = wallet.isBlocked ? "suspended" : "reactivated";

  return {
    success: true,
    message: `Account ${status} successfully`,
    data: { wallet },
  };
};
