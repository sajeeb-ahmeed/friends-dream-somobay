import { pgTable, text, serial, integer, boolean, timestamp, date, decimal, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Members (সদস্য)
export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  fatherName: text("father_name"),
  motherName: text("mother_name"),
  phone: text("phone").notNull(),
  nid: text("nid"),
  address: text("address"),
  profession: text("profession"),
  photoUrl: text("photo_url"),
  signatureUrl: text("signature_url"),
  nomineeName: text("nominee_name"),
  nomineeRelation: text("nominee_relation"),
  nomineePhotoUrl: text("nominee_photo_url"),
  status: text("status").default("active"), // active, inactive
  memberId: text("member_id").unique(), // Custom ID format
  createdAt: timestamp("created_at").defaultNow(),
});

// Shares (শেয়ার)
export const shares = pgTable("shares", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").notNull(),
  amount: integer("amount").notNull(),
  quantity: integer("quantity").notNull(),
  type: text("type").notNull(), // buy, sell
  date: timestamp("date").defaultNow(),
});

// Savings (সঞ্চয়)
export const savings = pgTable("savings", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").notNull(),
  type: text("type").notNull(), // daily, weekly, monthly, fdr
  amount: integer("amount").notNull(),
  date: timestamp("date").defaultNow(),
  status: text("status").default("deposit"), // deposit, withdraw
  transactionId: text("transaction_id"),
});

// Loans (ঋণ)
export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").notNull(),
  amount: integer("amount").notNull(),
  interestRate: decimal("interest_rate").notNull(),
  durationMonths: integer("duration_months").notNull(),
  type: text("type").notNull(), // general, emergency
  status: text("status").default("active"), // active, paid, default
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
});

// Loan Installments (কিস্তি)
export const installments = pgTable("installments", {
  id: serial("id").primaryKey(),
  loanId: integer("loan_id").notNull(),
  amount: integer("amount").notNull(),
  dueDate: timestamp("due_date").notNull(),
  paidDate: timestamp("paid_date"),
  status: text("status").default("pending"), // pending, paid, overdue
});

// Transactions (লেনদেন) - for all income/expense
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // income, expense
  category: text("category").notNull(), // admission_fee, office_rent, salary, etc.
  amount: integer("amount").notNull(),
  date: timestamp("date").defaultNow(),
  description: text("description"),
  method: text("method").default("cash"), // cash, bank
  referenceId: text("reference_id"), // check no, trx id
});

// Notices (নোটিশ)
export const notices = pgTable("notices", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  date: timestamp("date").defaultNow(),
  priority: text("priority").default("normal"), // normal, high
});

// Users/Admins
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").default("admin"), // admin, super_admin
  name: text("name").notNull(),
});

// Schemas
export const insertMemberSchema = createInsertSchema(members).omit({ id: true, createdAt: true });
export const insertShareSchema = createInsertSchema(shares).omit({ id: true, date: true });
export const insertSavingsSchema = createInsertSchema(savings).omit({ id: true, date: true });
export const insertLoanSchema = createInsertSchema(loans).omit({ id: true, startDate: true, endDate: true, status: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, date: true });
export const insertNoticeSchema = createInsertSchema(notices).omit({ id: true, date: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true });

// Types
export type Member = typeof members.$inferSelect;
export type InsertMember = z.infer<typeof insertMemberSchema>;
export type Share = typeof shares.$inferSelect;
export type InsertShare = z.infer<typeof insertShareSchema>;
export type Saving = typeof savings.$inferSelect;
export type InsertSaving = z.infer<typeof insertSavingsSchema>;
export type Loan = typeof loans.$inferSelect;
export type InsertLoan = z.infer<typeof insertLoanSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Notice = typeof notices.$inferSelect;
export type InsertNotice = z.infer<typeof insertNoticeSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
