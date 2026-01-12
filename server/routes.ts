import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Members
  app.get(api.members.list.path, async (req, res) => {
    const members = await storage.getMembers();
    res.json(members);
  });

  app.post(api.members.create.path, async (req, res) => {
    try {
      const input = api.members.create.input.parse(req.body);
      const member = await storage.createMember(input);
      res.status(201).json(member);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  app.get(api.members.get.path, async (req, res) => {
    const member = await storage.getMember(Number(req.params.id));
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  });

  app.put(api.members.update.path, async (req, res) => {
    const member = await storage.updateMember(Number(req.params.id), req.body);
    res.json(member);
  });

  // Shares
  app.get(api.shares.list.path, async (req, res) => {
    const shares = await storage.getShares();
    res.json(shares);
  });

  app.post(api.shares.create.path, async (req, res) => {
    const input = api.shares.create.input.parse(req.body);
    const share = await storage.createShare(input);
    res.status(201).json(share);
  });

  // Savings
  app.get(api.savings.list.path, async (req, res) => {
    const savings = await storage.getSavings();
    res.json(savings);
  });

  app.post(api.savings.create.path, async (req, res) => {
    const input = api.savings.create.input.parse(req.body);
    const saving = await storage.createSaving(input);
    res.status(201).json(saving);
  });

  // Loans
  app.get(api.loans.list.path, async (req, res) => {
    const loans = await storage.getLoans();
    res.json(loans);
  });

  app.post(api.loans.create.path, async (req, res) => {
    const input = api.loans.create.input.parse(req.body);
    const loan = await storage.createLoan(input);
    res.status(201).json(loan);
  });

  // Transactions
  app.get(api.transactions.list.path, async (req, res) => {
    const transactions = await storage.getTransactions();
    res.json(transactions);
  });

  app.post(api.transactions.create.path, async (req, res) => {
    const input = api.transactions.create.input.parse(req.body);
    const transaction = await storage.createTransaction(input);
    res.status(201).json(transaction);
  });

  // Notices
  app.get(api.notices.list.path, async (req, res) => {
    const notices = await storage.getNotices();
    res.json(notices);
  });

  app.post(api.notices.create.path, async (req, res) => {
    const input = api.notices.create.input.parse(req.body);
    const notice = await storage.createNotice(input);
    res.status(201).json(notice);
  });

  // Seed Data
  if ((await storage.getMembers()).length === 0) {
    console.log("Seeding database...");
    
    const m1 = await storage.createMember({
      name: "রহিম উদ্দিন",
      phone: "01711223344",
      fatherName: "করিম উদ্দিন",
      address: "ঢাকা, বাংলাদেশ",
      status: "active",
      memberId: "M-001"
    });

    const m2 = await storage.createMember({
      name: "ফাতেমা বেগম",
      phone: "01811223344",
      fatherName: "আব্দুল মালেক",
      address: "চট্টগ্রাম, বাংলাদেশ",
      status: "active",
      memberId: "M-002"
    });

    await storage.createShare({
      memberId: m1.id,
      amount: 5000,
      quantity: 50,
      type: "buy"
    });

    await storage.createLoan({
      memberId: m2.id,
      amount: 50000,
      interestRate: "10.0",
      durationMonths: 12,
      type: "general"
    });

    await storage.createTransaction({
      type: "income",
      category: "share_capital",
      amount: 5000,
      description: "শেয়ার ক্রয় - রহিম উদ্দিন",
      method: "cash"
    });

    await storage.createNotice({
      title: "সাধারণ সভা",
      content: "আগামী শুক্রবার বার্ষিক সাধারণ সভা অনুষ্ঠিত হবে।",
      priority: "high"
    });
  }

  return httpServer;
}
