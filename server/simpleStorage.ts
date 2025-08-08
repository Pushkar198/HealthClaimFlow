// Simplified storage implementation for initial working version
export interface SimpleUser {
  id: string;
  username: string;
  role: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface SimpleClaim {
  id: string;
  claimNumber: string;
  policyNumber: string;
  firstName: string;
  lastName: string;
  hospitalName: string;
  totalAmount: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  submittedBy: string;
  submittedAt: string;
  assignedAgentId?: string;
}

export interface SimpleAgent {
  id: string;
  fullName: string;
  email: string;
  agentType: 'regular' | 'medical';
  isActive: boolean;
}

// In-memory storage for initial working version
class SimpleStorage {
  private claims: SimpleClaim[] = [
    {
      id: '1',
      claimNumber: 'CLM-2025-001',
      policyNumber: 'POL123456',
      firstName: 'John',
      lastName: 'Doe',
      hospitalName: 'City Hospital',
      totalAmount: '50000',
      status: 'pending',
      submittedBy: 'customer',
      submittedAt: new Date().toISOString(),
    },
    {
      id: '2',
      claimNumber: 'CLM-2025-002',
      policyNumber: 'POL789012',
      firstName: 'Jane',
      lastName: 'Smith',
      hospitalName: 'General Hospital',
      totalAmount: '25000',
      status: 'under_review',
      submittedBy: 'hospital',
      submittedAt: new Date().toISOString(),
      assignedAgentId: '1',
    }
  ];

  private agents: SimpleAgent[] = [
    {
      id: '1',
      fullName: 'Agent Smith',
      email: 'agent@example.com',
      agentType: 'regular',
      isActive: true,
    },
    {
      id: '2',
      fullName: 'Dr. Medical Agent',
      email: 'medical@example.com',
      agentType: 'medical',
      isActive: true,
    }
  ];

  // Admin stats
  getAdminStats() {
    return {
      totalClaims: this.claims.length,
      pendingClaims: this.claims.filter(c => c.status === 'pending').length,
      activeAgents: this.agents.filter(a => a.isActive).length,
      approvedToday: this.claims.filter(c => c.status === 'approved').length,
    };
  }

  // Get all claims
  getAllClaims() {
    return this.claims;
  }

  // Get all agents
  getAllAgents() {
    return this.agents;
  }

  // Agent stats
  getAgentStats(agentId: string) {
    const assignedClaims = this.claims.filter(c => c.assignedAgentId === agentId);
    return {
      assignedClaims: assignedClaims.length,
      reviewedToday: assignedClaims.filter(c => c.status === 'approved' || c.status === 'rejected').length,
      pendingReview: assignedClaims.filter(c => c.status === 'under_review').length,
      agent: this.agents.find(a => a.id === agentId),
    };
  }

  // Get claims by agent
  getClaimsByAgent(agentId: string) {
    return this.claims.filter(c => c.assignedAgentId === agentId);
  }

  // Create new claim
  createClaim(claimData: any) {
    const newClaim: SimpleClaim = {
      id: (this.claims.length + 1).toString(),
      claimNumber: `CLM-2025-${String(this.claims.length + 1).padStart(3, '0')}`,
      policyNumber: claimData.policyNumber || 'POL' + Date.now(),
      firstName: claimData.firstName || 'Unknown',
      lastName: claimData.lastName || 'User',
      hospitalName: claimData.hospitalName || 'Unknown Hospital',
      totalAmount: claimData.totalAmount || '0',
      status: 'pending',
      submittedBy: claimData.submittedBy || 'customer',
      submittedAt: new Date().toISOString(),
    };
    this.claims.push(newClaim);
    return newClaim;
  }

  // Create new agent
  createAgent(agentData: any) {
    const newAgent: SimpleAgent = {
      id: (this.agents.length + 1).toString(),
      fullName: agentData.fullName || 'New Agent',
      email: agentData.email || 'agent@example.com',
      agentType: agentData.agentType || 'regular',
      isActive: true,
    };
    this.agents.push(newAgent);
    return newAgent;
  }

  // Assign claim to agent
  assignClaimToAgent(claimId: string, agentId: string) {
    const claim = this.claims.find(c => c.id === claimId);
    if (claim) {
      claim.assignedAgentId = agentId;
      claim.status = 'under_review';
    }
    return claim;
  }

  // Update claim status
  updateClaimStatus(claimId: string, status: string, notes?: string) {
    const claim = this.claims.find(c => c.id === claimId);
    if (claim) {
      claim.status = status as any;
    }
    return claim;
  }
}

export const simpleStorage = new SimpleStorage();