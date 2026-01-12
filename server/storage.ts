import { 
  users, members, shares, savings, loans, transactions, notices,
  type User, type InsertUser,
  type Member, type InsertMember,
  type Share, type InsertShare,
  type Saving, type InsertSaving,
  type Loan, type InsertLoan,
  type Transaction, type InsertTransaction,
  type Notice, type InsertNotice
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getMembers(): Promise<Member[]>;
  getMember(id: number): Promise<Member | undefined>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(id: number, member: Partial<InsertMember>): Promise<Member>;

  getShares(): Promise<Share[]>;
  createShare(share: InsertShare): Promise<Share>;

  getSavings(): Promise<Saving[]>;
  createSaving(saving: InsertSaving): Promise<Saving>;

  getLoans(): Promise<Loan[]>;
  createLoan(loan: InsertLoan): Promise<Loan>;

  getTransactions(): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  getNotices(): Promise<Notice[]>;
  createNotice(notice: InsertNotice): Promise<Notice>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private members: Map<number, Member>;
  private shares: Map<number, Share>;
  private savings: Map<number, Saving>;
  private loans: Map<number, Loan>;
  private transactions: Map<number, Transaction>;
  private notices: Map<number, Notice>;
  
  private currentId: { [key: string]: number };

  constructor() {
    this.users = new Map();
    this.members = new Map();
    this.shares = new Map();
    this.savings = new Map();
    this.loans = new Map();
    this.transactions = new Map();
    this.notices = new Map();
    
    this.currentId = {
      users: 1,
      members: 1,
      shares: 1,
      savings: 1,
      loans: 1,
      transactions: 1,
      notices: 1
    };
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId.users++;
    const user: User = { ...insertUser, id, role: insertUser.role ?? 'admin' };
    this.users.set(id, user);
    return user;
  }

  async getMembers(): Promise<Member[]> {
    return Array.from(this.members.values());
  }

  async getMember(id: number): Promise<Member | undefined> {
    return this.members.get(id);
  }

  async createMember(insertMember: InsertMember): Promise<Member> {
    const id = this.currentId.members++;
    const member: Member = { 
      ...insertMember, 
      id, 
      status: insertMember.status ?? 'active',
      createdAt: new Date(),
      fatherName: insertMember.fatherName ?? null,
      motherName: insertMember.motherName ?? null,
      nid: insertMember.nid ?? null,
      address: insertMember.address ?? null,
      profession: insertMember.profession ?? null,
      photoUrl: insertMember.photoUrl ?? null,
      signatureUrl: insertMember.signatureUrl ?? null,
      nomineeName: insertMember.nomineeName ?? null,
      nomineeRelation: insertMember.nomineeRelation ?? null,
      nomineePhotoUrl: insertMember.nomineePhotoUrl ?? null,
      memberId: insertMember.memberId ?? `MEM-${id}`
    };
    this.members.set(id, member);
    return member;
  }

  async updateMember(id: number, updates: Partial<InsertMember>): Promise<Member> {
    const existing = this.members.get(id);
    if (!existing) throw new Error("Member not found");
    const updated = { ...existing, ...updates };
    this.members.set(id, updated);
    return updated;
  }

  async getShares(): Promise<Share[]> {
    return Array.from(this.shares.values());
  }

  async createShare(insertShare: InsertShare): Promise<Share> {
    const id = this.currentId.shares++;
    const share: Share = { ...insertShare, id, date: new Date() };
    this.shares.set(id, share);
    return share;
  }

  async getSavings(): Promise<Saving[]> {
    return Array.from(this.savings.values());
  }

  async createSaving(insertSaving: InsertSaving): Promise<Saving> {
    const id = this.currentId.savings++;
    const saving: Saving = { 
      ...insertSaving, 
      id, 
      date: new Date(),
      status: insertSaving.status ?? 'deposit',
      transactionId: insertSaving.transactionId ?? null
    };
    this.savings.set(id, saving);
    return saving;
  }

  async getLoans(): Promise<Loan[]> {
    return Array.from(this.loans.values());
  }

  async createLoan(insertLoan: InsertLoan): Promise<Loan> {
    const id = this.currentId.loans++;
    const loan: Loan = { 
      ...insertLoan, 
      id, 
      startDate: new Date(),
      endDate: null,
      status: 'active'
    };
    this.loans.set(id, loan);
    return loan;
  }

  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values());
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.currentId.transactions++;
    const transaction: Transaction = { 
      ...insertTransaction, 
      id, 
      date: new Date(),
      description: insertTransaction.description ?? null,
      method: insertTransaction.method ?? 'cash',
      referenceId: insertTransaction.referenceId ?? null
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async getNotices(): Promise<Notice[]> {
    return Array.from(this.notices.values());
  }

  async createNotice(insertNotice: InsertNotice): Promise<Notice> {
    const id = this.currentId.notices++;
    const notice: Notice = { 
      ...insertNotice, 
      id, 
      date: new Date(),
      priority: insertNotice.priority ?? 'normal'
    };
    this.notices.set(id, notice);
    return notice;
  }
}

export const storage = new MemStorage();
