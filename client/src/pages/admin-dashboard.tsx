import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Clock, 
  Users, 
  CheckCircle, 
  Building2,
  LogOut,
  UserPlus,
  Search
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AdminDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newAgent, setNewAgent] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    agentType: 'regular' as 'regular' | 'medical',
    medicalLicenseNumber: '',
    specialization: '',
    experienceYears: 0,
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/stats'],
    retry: false,
  });

  // Fetch agents
  const { data: agents, isLoading: agentsLoading } = useQuery({
    queryKey: ['/api/admin/agents'],
    retry: false,
  });

  // Fetch claims
  const { data: claims, isLoading: claimsLoading } = useQuery({
    queryKey: ['/api/admin/claims'],
    retry: false,
  });

  // Create agent mutation
  const createAgentMutation = useMutation({
    mutationFn: async (agentData: any) => {
      await apiRequest('POST', '/api/admin/agents', agentData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Agent created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/agents'] });
      setNewAgent({
        fullName: '',
        email: '',
        phoneNumber: '',
        agentType: 'regular',
        medicalLicenseNumber: '',
        specialization: '',
        experienceYears: 0,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create agent",
        variant: "destructive",
      });
    },
  });

  // Assign claim mutation
  const assignClaimMutation = useMutation({
    mutationFn: async ({ claimId, agentId }: { claimId: string; agentId: string }) => {
      await apiRequest('POST', `/api/admin/claims/${claimId}/assign`, { agentId });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Claim assigned successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/claims'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to assign claim",
        variant: "destructive",
      });
    },
  });

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    createAgentMutation.mutate(newAgent);
  };

  const handleAssignClaim = (claimId: string, agentId: string) => {
    assignClaimMutation.mutate({ claimId, agentId });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending" },
      under_review: { variant: "default" as const, label: "Under Review" },
      approved: { variant: "default" as const, label: "Approved", className: "bg-green-100 text-green-800" },
      rejected: { variant: "destructive" as const, label: "Rejected" },
      more_info_required: { variant: "outline" as const, label: "More Info Required" },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <Badge variant={config.variant} className={config.className}>
        {config.label}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Building2 className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">Administrator</Badge>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <Button 
                variant="ghost" 
                onClick={() => window.location.href = '/api/logout'}
                className="text-gray-700 hover:text-red-600"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Claims</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsLoading ? '...' : stats?.totalClaims || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Review</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {statsLoading ? '...' : stats?.pendingClaims || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Agents</p>
                  <p className="text-2xl font-bold text-green-600">
                    {statsLoading ? '...' : stats?.activeAgents || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Approved Today</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {statsLoading ? '...' : stats?.approvedToday || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-primary-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="claims" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="claims">Claims Management</TabsTrigger>
            <TabsTrigger value="agents">Agent Management</TabsTrigger>
          </TabsList>

          {/* Claims Management */}
          <TabsContent value="claims">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Recent Claims</CardTitle>
                  <div className="flex space-x-3">
                    <Select>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="under_review">Under Review</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input placeholder="Search claims..." className="pl-10 w-64" />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {claimsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading claims...</p>
                  </div>
                ) : claims && claims.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Claim ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hospital</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {claims.map((claim: any) => (
                          <tr key={claim.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {claim.claimNumber}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {claim.patientFirstName} {claim.patientSurname}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {claim.hospitalName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ₹{parseFloat(claim.totalAmount).toLocaleString('en-IN')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getStatusBadge(claim.status)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {claim.assignedAgentId ? 'Assigned' : 'Unassigned'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {!claim.assignedAgentId ? (
                                <Select onValueChange={(agentId) => handleAssignClaim(claim.id, agentId)}>
                                  <SelectTrigger className="w-32">
                                    <SelectValue placeholder="Assign Agent" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {agents?.map((agent: any) => (
                                      <SelectItem key={agent.id} value={agent.id}>
                                        {agent.fullName}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Button variant="ghost" size="sm">View Details</Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No claims found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Agent Management */}
          <TabsContent value="agents">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Create Agent Form */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <UserPlus className="w-5 h-5 mr-2" />
                      Create New Agent
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateAgent} className="space-y-4">
                      <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          value={newAgent.fullName}
                          onChange={(e) => setNewAgent({...newAgent, fullName: e.target.value})}
                          placeholder="Enter full name"
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newAgent.email}
                          onChange={(e) => setNewAgent({...newAgent, email: e.target.value})}
                          placeholder="Enter email address"
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        <Input
                          id="phoneNumber"
                          type="tel"
                          value={newAgent.phoneNumber}
                          onChange={(e) => setNewAgent({...newAgent, phoneNumber: e.target.value})}
                          placeholder="Enter phone number"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="agentType">Agent Type</Label>
                        <Select 
                          value={newAgent.agentType} 
                          onValueChange={(value: 'regular' | 'medical') => setNewAgent({...newAgent, agentType: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select agent type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="regular">Regular Agent</SelectItem>
                            <SelectItem value="medical">Medical Professional</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {newAgent.agentType === 'medical' && (
                        <>
                          <div>
                            <Label htmlFor="medicalLicenseNumber">Medical License Number</Label>
                            <Input
                              id="medicalLicenseNumber"
                              value={newAgent.medicalLicenseNumber}
                              onChange={(e) => setNewAgent({...newAgent, medicalLicenseNumber: e.target.value})}
                              placeholder="Enter license number"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="specialization">Specialization</Label>
                            <Input
                              id="specialization"
                              value={newAgent.specialization}
                              onChange={(e) => setNewAgent({...newAgent, specialization: e.target.value})}
                              placeholder="Enter specialization"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="experienceYears">Experience (Years)</Label>
                            <Input
                              id="experienceYears"
                              type="number"
                              value={newAgent.experienceYears}
                              onChange={(e) => setNewAgent({...newAgent, experienceYears: parseInt(e.target.value) || 0})}
                              placeholder="Years of experience"
                            />
                          </div>
                        </>
                      )}
                      
                      <Button 
                        type="submit" 
                        className="w-full"
                        disabled={createAgentMutation.isPending}
                      >
                        {createAgentMutation.isPending ? 'Creating...' : 'Create Agent'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
              
              {/* Agents List */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>Active Agents</CardTitle>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input placeholder="Search agents..." className="pl-10 w-64" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {agentsLoading ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading agents...</p>
                      </div>
                    ) : agents && agents.length > 0 ? (
                      <div className="space-y-4">
                        {agents.map((agent: any) => (
                          <div key={agent.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                  <span className="text-sm font-medium text-blue-600">
                                    {agent.fullName.split(' ').map((n: string) => n[0]).join('')}
                                  </span>
                                </div>
                                <div>
                                  <h4 className="text-sm font-medium text-gray-900">{agent.fullName}</h4>
                                  <p className="text-sm text-gray-500">
                                    {agent.agentType === 'medical' ? 'Medical Professional' : 'Regular Agent'}
                                    {agent.specialization && ` • ${agent.specialization}`}
                                  </p>
                                  <p className="text-xs text-gray-400">{agent.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-4">
                                <Badge variant={agent.isActive ? "default" : "secondary"} className={agent.isActive ? "bg-green-100 text-green-800" : ""}>
                                  {agent.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                                <Button variant="ghost" size="sm">Edit</Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">No agents found</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
