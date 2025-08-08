import {
  users,
  agents,
  claims,
  documents,
  type User,
  type UpsertUser,
  type Agent,
  type InsertAgent,
  type Claim,
  type InsertClaim,
  type Document,
  type InsertDocument,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Agent operations
  createAgent(agent: InsertAgent): Promise<Agent>;
  getAgent(id: string): Promise<Agent | undefined>;
  getAgentByEmail(email: string): Promise<Agent | undefined>;
  getAllAgents(): Promise<Agent[]>;
  updateAgent(id: string, updates: Partial<InsertAgent>): Promise<Agent>;
  
  // Claim operations
  createClaim(claim: InsertClaim): Promise<Claim>;
  getClaim(id: string): Promise<Claim | undefined>;
  getClaimByNumber(claimNumber: string): Promise<Claim | undefined>;
  getAllClaims(): Promise<Claim[]>;
  getClaimsByStatus(status: string): Promise<Claim[]>;
  getClaimsByAgent(agentId: string): Promise<Claim[]>;
  getUnassignedClaims(): Promise<Claim[]>;
  updateClaim(id: string, updates: Partial<Claim>): Promise<Claim>;
  assignClaimToAgent(claimId: string, agentId: string): Promise<Claim>;
  
  // Document operations
  createDocument(document: InsertDocument): Promise<Document>;
  getDocumentsByClaimId(claimId: string): Promise<Document[]>;
  deleteDocument(id: string): Promise<void>;
  
  // Statistics
  getClaimStats(): Promise<{
    totalClaims: number;
    pendingClaims: number;
    activeAgents: number;
    approvedToday: number;
  }>;
  
  getAgentStats(agentId: string): Promise<{
    assignedClaims: number;
    reviewedToday: number;
    pendingReview: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Agent operations
  async createAgent(agentData: InsertAgent): Promise<Agent> {
    const [agent] = await db.insert(agents).values(agentData).returning();
    return agent;
  }

  async getAgent(id: string): Promise<Agent | undefined> {
    const [agent] = await db.select().from(agents).where(eq(agents.id, id));
    return agent;
  }

  async getAgentByEmail(email: string): Promise<Agent | undefined> {
    const [agent] = await db.select().from(agents).where(eq(agents.email, email));
    return agent;
  }

  async getAllAgents(): Promise<Agent[]> {
    return await db.select().from(agents).orderBy(desc(agents.createdAt));
  }

  async updateAgent(id: string, updates: Partial<InsertAgent>): Promise<Agent> {
    const [agent] = await db
      .update(agents)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(agents.id, id))
      .returning();
    return agent;
  }

  // Claim operations
  async createClaim(claimData: InsertClaim): Promise<Claim> {
    // Generate claim number
    const year = new Date().getFullYear();
    const claimsCount = await db.select({ count: count() }).from(claims);
    const claimNumber = `CLM-${year}-${String(claimsCount[0].count + 1).padStart(3, '0')}`;
    
    const [claim] = await db
      .insert(claims)
      .values({ ...claimData, claimNumber })
      .returning();
    return claim;
  }

  async getClaim(id: string): Promise<Claim | undefined> {
    const [claim] = await db.select().from(claims).where(eq(claims.id, id));
    return claim;
  }

  async getClaimByNumber(claimNumber: string): Promise<Claim | undefined> {
    const [claim] = await db.select().from(claims).where(eq(claims.claimNumber, claimNumber));
    return claim;
  }

  async getAllClaims(): Promise<Claim[]> {
    return await db.select().from(claims).orderBy(desc(claims.submittedAt));
  }

  async getClaimsByStatus(status: string): Promise<Claim[]> {
    return await db.select().from(claims).where(eq(claims.status, status as any)).orderBy(desc(claims.submittedAt));
  }

  async getClaimsByAgent(agentId: string): Promise<Claim[]> {
    return await db.select().from(claims).where(eq(claims.assignedAgentId, agentId)).orderBy(desc(claims.submittedAt));
  }

  async getUnassignedClaims(): Promise<Claim[]> {
    return await db.select().from(claims).where(eq(claims.assignedAgentId, null)).orderBy(desc(claims.submittedAt));
  }

  async updateClaim(id: string, updates: Partial<Claim>): Promise<Claim> {
    const [claim] = await db
      .update(claims)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(claims.id, id))
      .returning();
    return claim;
  }

  async assignClaimToAgent(claimId: string, agentId: string): Promise<Claim> {
    const [claim] = await db
      .update(claims)
      .set({ 
        assignedAgentId: agentId, 
        status: 'under_review',
        updatedAt: new Date() 
      })
      .where(eq(claims.id, claimId))
      .returning();
    return claim;
  }

  // Document operations
  async createDocument(documentData: InsertDocument): Promise<Document> {
    const [document] = await db.insert(documents).values(documentData).returning();
    return document;
  }

  async getDocumentsByClaimId(claimId: string): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.claimId, claimId));
  }

  async deleteDocument(id: string): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // Statistics
  async getClaimStats(): Promise<{
    totalClaims: number;
    pendingClaims: number;
    activeAgents: number;
    approvedToday: number;
  }> {
    const totalClaimsResult = await db.select({ count: count() }).from(claims);
    const pendingClaimsResult = await db.select({ count: count() }).from(claims).where(eq(claims.status, 'pending'));
    const activeAgentsResult = await db.select({ count: count() }).from(agents).where(eq(agents.isActive, true));
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const approvedTodayResult = await db.select({ count: count() }).from(claims)
      .where(and(
        eq(claims.status, 'approved'),
        eq(claims.reviewedAt, today)
      ));

    return {
      totalClaims: totalClaimsResult[0].count,
      pendingClaims: pendingClaimsResult[0].count,
      activeAgents: activeAgentsResult[0].count,
      approvedToday: approvedTodayResult[0].count,
    };
  }

  async getAgentStats(agentId: string): Promise<{
    assignedClaims: number;
    reviewedToday: number;
    pendingReview: number;
  }> {
    const assignedClaimsResult = await db.select({ count: count() }).from(claims)
      .where(eq(claims.assignedAgentId, agentId));
    
    const pendingReviewResult = await db.select({ count: count() }).from(claims)
      .where(and(
        eq(claims.assignedAgentId, agentId),
        eq(claims.status, 'under_review')
      ));

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const reviewedTodayResult = await db.select({ count: count() }).from(claims)
      .where(and(
        eq(claims.assignedAgentId, agentId),
        eq(claims.reviewedAt, today)
      ));

    return {
      assignedClaims: assignedClaimsResult[0].count,
      reviewedToday: reviewedTodayResult[0].count,
      pendingReview: pendingReviewResult[0].count,
    };
  }
}

export const storage = new DatabaseStorage();
