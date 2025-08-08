import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClaimDetailsModal } from "@/components/claim-details-modal";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  UserCheck,
  LogOut,
  Eye
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";

export default function AgentDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [showClaimDetails, setShowClaimDetails] = useState(false);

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

  // Fetch agent stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/agent/stats'],
    retry: false,
  });

  // Fetch agent claims
  const { data: claims, isLoading: claimsLoading } = useQuery({
    queryKey: ['/api/agent/claims'],
    retry: false,
  });

  // Update claim mutation
  const updateClaimMutation = useMutation({
    mutationFn: async ({ claimId, status, notes }: { claimId: string; status: string; notes?: string }) => {
      await apiRequest('PUT', `/api/agent/claims/${claimId}`, { status, notes });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Claim updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/agent/claims'] });
      queryClient.invalidateQueries({ queryKey: ['/api/agent/stats'] });
      setShowClaimDetails(false);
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
        description: "Failed to update claim",
        variant: "destructive",
      });
    },
  });

  const handleViewClaim = (claim: any) => {
    setSelectedClaim(claim);
    setShowClaimDetails(true);
  };

  const handleUpdateClaim = (claimId: string, status: string, notes?: string) => {
    updateClaimMutation.mutate({ claimId, status, notes });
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

  const getPriorityColor = (claim: any) => {
    // Simple priority calculation based on amount and days since submission
    const amount = parseFloat(claim.totalAmount);
    const daysOld = Math.floor((new Date().getTime() - new Date(claim.submittedAt).getTime()) / (1000 * 60 * 60 * 24));
    
    if (amount > 100000 || daysOld > 7) return "bg-red-400"; // High priority
    if (amount > 50000 || daysOld > 3) return "bg-yellow-400"; // Medium priority
    return "bg-green-400"; // Low priority
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading agent dashboard...</p>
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
              <UserCheck className="w-8 h-8 text-green-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Agent Dashboard</h1>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {user?.agent?.agentType === 'medical' ? 'Medical Professional' : 'Insurance Agent'}
                </Badge>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-gray-500">
                  {user?.agent?.specialization || 'Claims Specialist'}
                </p>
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
        {/* Agent Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Assigned Claims</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statsLoading ? '...' : stats?.assignedClaims || 0}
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
                  <p className="text-sm text-gray-600">Reviewed Today</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {statsLoading ? '...' : stats?.reviewedToday || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-primary-600" />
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
                    {statsLoading ? '...' : stats?.pendingReview || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Assigned Claims */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Assigned Claims</CardTitle>
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {claimsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading claims...</p>
              </div>
            ) : claims && claims.length > 0 ? (
              <div className="space-y-4">
                {claims.map((claim: any) => (
                  <div key={claim.id} className="p-6 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 ${getPriorityColor(claim)} rounded-full`}></div>
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">
                            {claim.claimNumber} - {claim.patientFirstName} {claim.patientSurname}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {claim.hospitalName} • {claim.hospitalizationReason}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {getStatusBadge(claim.status)}
                        <span className="text-lg font-semibold text-gray-900">
                          ₹{parseFloat(claim.totalAmount).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div className="text-sm">
                        <span className="text-gray-500">Submitted:</span>
                        <span className="text-gray-900 ml-1">
                          {new Date(claim.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Treatment Date:</span>
                        <span className="text-gray-900 ml-1">
                          {new Date(claim.admissionDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Claim Type:</span>
                        <span className="text-gray-900 ml-1 capitalize">{claim.claimType}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Patient Age:</span>
                        <span className="text-gray-900 ml-1">{claim.patientAgeYears} years</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex space-x-2">
                        <Badge variant="outline" className="text-xs">Medical Records</Badge>
                        <Badge variant="outline" className="text-xs">Bills</Badge>
                        <Badge variant="outline" className="text-xs">Prescriptions</Badge>
                      </div>
                      <Button 
                        onClick={() => handleViewClaim(claim)}
                        className="bg-primary-500 hover:bg-primary-600"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Review Claim
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No assigned claims found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Claim Details Modal */}
      {showClaimDetails && selectedClaim && (
        <ClaimDetailsModal
          claim={selectedClaim}
          isOpen={showClaimDetails}
          onClose={() => setShowClaimDetails(false)}
          onUpdateClaim={handleUpdateClaim}
          isUpdating={updateClaimMutation.isPending}
        />
      )}
    </div>
  );
}
