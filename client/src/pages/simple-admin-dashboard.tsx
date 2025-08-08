import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  FileText, 
  TrendingUp, 
  Activity, 
  LogOut,
  Plus,
  UserPlus
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AdminStats {
  totalClaims: number;
  pendingClaims: number;
  activeAgents: number;
  approvedToday: number;
}

interface Claim {
  id: string;
  claimNumber: string;
  policyNumber: string;
  firstName: string;
  lastName: string;
  hospitalName: string;
  totalAmount: string;
  status: string;
  submittedBy: string;
  submittedAt: string;
  assignedAgentId?: string;
}

interface Agent {
  id: string;
  fullName: string;
  email: string;
  agentType: string;
  isActive: boolean;
}

function StatCard({ title, value, icon: Icon, description }: {
  title: string;
  value: number | string;
  icon: any;
  description: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function ClaimsTable() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: claims = [], isLoading } = useQuery<Claim[]>({
    queryKey: ['/api/admin/claims'],
  });

  const { data: agents = [] } = useQuery<Agent[]>({
    queryKey: ['/api/admin/agents'],
  });

  const assignMutation = useMutation({
    mutationFn: async ({ claimId, agentId }: { claimId: string; agentId: string }) => {
      return apiRequest(`/api/admin/claims/${claimId}/assign`, 'POST', { agentId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/claims'] });
      toast({
        title: "Success",
        description: "Claim assigned successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to assign claim",
        variant: "destructive",
      });
    },
  });

  const handleAssignClaim = (claimId: string, agentId: string) => {
    assignMutation.mutate({ claimId, agentId });
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading claims...</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Claim Number</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Hospital</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Submitted By</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {claims.map((claim) => (
            <TableRow key={claim.id}>
              <TableCell className="font-medium">{claim.claimNumber}</TableCell>
              <TableCell>{claim.firstName} {claim.lastName}</TableCell>
              <TableCell>{claim.hospitalName}</TableCell>
              <TableCell>₹{Number(claim.totalAmount).toLocaleString()}</TableCell>
              <TableCell>
                <Badge variant={
                  claim.status === 'pending' ? 'secondary' :
                  claim.status === 'under_review' ? 'default' :
                  claim.status === 'approved' ? 'default' :
                  'destructive'
                }>
                  {claim.status.replace('_', ' ')}
                </Badge>
              </TableCell>
              <TableCell className="capitalize">{claim.submittedBy}</TableCell>
              <TableCell>
                {claim.status === 'pending' && (
                  <Select onValueChange={(agentId) => handleAssignClaim(claim.id, agentId)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Assign Agent" />
                    </SelectTrigger>
                    <SelectContent>
                      {agents.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id}>
                          {agent.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {claim.assignedAgentId && (
                  <span className="text-sm text-muted-foreground">
                    Assigned to {agents.find((a) => a.id === claim.assignedAgentId)?.fullName}
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function AgentsTable() {
  const { data: agents = [], isLoading } = useQuery<Agent[]>({
    queryKey: ['/api/admin/agents'],
  });

  if (isLoading) {
    return <div className="text-center py-8">Loading agents...</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {agents.map((agent) => (
            <TableRow key={agent.id}>
              <TableCell className="font-medium">{agent.fullName}</TableCell>
              <TableCell>{agent.email}</TableCell>
              <TableCell className="capitalize">
                <Badge variant={agent.agentType === 'medical' ? 'default' : 'secondary'}>
                  {agent.agentType}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={agent.isActive ? 'default' : 'secondary'}>
                  {agent.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function CreateAgentDialog() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    agentType: 'regular',
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/admin/agents', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/agents'] });
      toast({
        title: "Success",
        description: "Agent created successfully",
      });
      setOpen(false);
      setFormData({ fullName: '', email: '', agentType: 'regular' });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create agent",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="w-4 h-4 mr-2" />
          Add Agent
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Agent</DialogTitle>
          <DialogDescription>
            Add a new agent to handle claim reviews
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="agentType">Agent Type</Label>
            <Select value={formData.agentType} onValueChange={(value) => setFormData(prev => ({ ...prev, agentType: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="regular">Regular Agent</SelectItem>
                <SelectItem value="medical">Medical Agent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating..." : "Create Agent"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function SimpleAdminDashboard() {
  const { toast } = useToast();
  
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
  });

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', 'POST');
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out",
      });
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Claim Buddy - Admin Dashboard
              </h1>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Claims"
            value={stats?.totalClaims || 0}
            icon={FileText}
            description="All submitted claims"
          />
          <StatCard
            title="Pending Claims"
            value={stats?.pendingClaims || 0}
            icon={TrendingUp}
            description="Awaiting agent assignment"
          />
          <StatCard
            title="Active Agents"
            value={stats?.activeAgents || 0}
            icon={Users}
            description="Available for claim review"
          />
          <StatCard
            title="Approved Today"
            value={stats?.approvedToday || 0}
            icon={Activity}
            description="Claims approved today"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="claims" className="space-y-6">
          <TabsList>
            <TabsTrigger value="claims">Claims Management</TabsTrigger>
            <TabsTrigger value="agents">Agent Management</TabsTrigger>
          </TabsList>

          <TabsContent value="claims">
            <Card>
              <CardHeader>
                <CardTitle>Claims Overview</CardTitle>
                <CardDescription>
                  Manage and assign claims to agents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ClaimsTable />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="agents">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Agent Management</CardTitle>
                  <CardDescription>
                    Manage agents and their access levels
                  </CardDescription>
                </div>
                <CreateAgentDialog />
              </CardHeader>
              <CardContent>
                <AgentsTable />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}