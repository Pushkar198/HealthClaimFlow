import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Calendar, 
  User, 
  Building2, 
  CreditCard,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageSquare,
  Download
} from "lucide-react";

interface ClaimDetailsModalProps {
  claim: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdateClaim: (claimId: string, status: string, notes?: string) => void;
  isUpdating: boolean;
}

export function ClaimDetailsModal({ 
  claim, 
  isOpen, 
  onClose, 
  onUpdateClaim, 
  isUpdating 
}: ClaimDetailsModalProps) {
  const [notes, setNotes] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const { data: documents } = useQuery({
    queryKey: ['/api/claims', claim?.id, 'documents'],
    enabled: !!claim?.id && isOpen,
    retry: false,
  });

  const handleUpdateClaim = (status: string) => {
    setSelectedStatus(status);
    onUpdateClaim(claim.id, status, notes);
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { icon: AlertCircle, className: "bg-yellow-100 text-yellow-800", label: "Pending" },
      under_review: { icon: AlertCircle, className: "bg-blue-100 text-blue-800", label: "Under Review" },
      approved: { icon: CheckCircle, className: "bg-green-100 text-green-800", label: "Approved" },
      rejected: { icon: XCircle, className: "bg-red-100 text-red-800", label: "Rejected" },
      more_info_required: { icon: MessageSquare, className: "bg-orange-100 text-orange-800", label: "More Info Required" },
    };
    
    const statusConfig = config[status as keyof typeof config] || config.pending;
    const StatusIcon = statusConfig.icon;
    
    return (
      <Badge className={statusConfig.className}>
        <StatusIcon className="w-3 h-3 mr-1" />
        {statusConfig.label}
      </Badge>
    );
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatAmount = (amount: string | number) => {
    return `₹${parseFloat(amount.toString()).toLocaleString('en-IN')}`;
  };

  if (!claim) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-2xl font-bold text-gray-900">
                {claim.claimNumber}
              </DialogTitle>
              <p className="text-gray-600 mt-1">
                {claim.patientFirstName} {claim.patientSurname} • {claim.hospitalName}
              </p>
            </div>
            {getStatusBadge(claim.status)}
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="patient">Patient Details</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="review">Review</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Claim Summary Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <CreditCard className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <h3 className="text-sm font-medium text-gray-500">Total Amount</h3>
                  <p className="text-2xl font-bold text-gray-900">{formatAmount(claim.totalAmount)}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <Building2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="text-sm font-medium text-gray-500">Claim Type</h3>
                  <p className="text-lg font-bold text-gray-900 capitalize">{claim.claimType}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <h3 className="text-sm font-medium text-gray-500">Submitted</h3>
                  <p className="text-sm font-medium text-gray-900">{formatDate(claim.submittedAt)}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <User className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <h3 className="text-sm font-medium text-gray-500">Patient Age</h3>
                  <p className="text-lg font-bold text-gray-900">{claim.patientAgeYears} years</p>
                </CardContent>
              </Card>
            </div>

            {/* Hospitalization Details */}
            <Card>
              <CardHeader>
                <CardTitle>Hospitalization Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Hospital Name</Label>
                      <p className="text-sm text-gray-900">{claim.hospitalName}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Room Category</Label>
                      <p className="text-sm text-gray-900 capitalize">{claim.roomCategory}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Reason</Label>
                      <p className="text-sm text-gray-900 capitalize">{claim.hospitalizationReason}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Admission Date</Label>
                      <p className="text-sm text-gray-900">{formatDate(claim.admissionDate)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Discharge Date</Label>
                      <p className="text-sm text-gray-900">{formatDate(claim.dischargeDate)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Duration</Label>
                      <p className="text-sm text-gray-900">
                        {Math.ceil((new Date(claim.dischargeDate).getTime() - new Date(claim.admissionDate).getTime()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expense Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { label: 'Pre-hospitalization Expenses', amount: claim.preHospitalizationExpenses },
                    { label: 'Hospitalization Expenses', amount: claim.hospitalizationExpenses },
                    { label: 'Post-hospitalization Expenses', amount: claim.postHospitalizationExpenses },
                    { label: 'Health Check-up Cost', amount: claim.healthCheckupCost },
                    { label: 'Ambulance Charges', amount: claim.ambulanceCharges },
                    { label: 'Other Expenses', amount: claim.otherExpenses },
                  ].map((expense) => (
                    parseFloat(expense.amount) > 0 && (
                      <div key={expense.label} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                        <span className="text-sm text-gray-600">{expense.label}</span>
                        <span className="text-sm font-medium text-gray-900">{formatAmount(expense.amount)}</span>
                      </div>
                    )
                  ))}
                  <div className="flex justify-between items-center py-2 font-bold text-lg border-t-2 border-gray-200">
                    <span className="text-gray-900">Total Amount</span>
                    <span className="text-primary-600">{formatAmount(claim.totalAmount)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Patient Details Tab */}
          <TabsContent value="patient" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Primary Insured */}
              <Card>
                <CardHeader>
                  <CardTitle>Primary Insured</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Name</Label>
                    <p className="text-sm text-gray-900">{claim.firstName} {claim.surname}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Policy Number</Label>
                    <p className="text-sm text-gray-900">{claim.policyNumber}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Email</Label>
                    <p className="text-sm text-gray-900">{claim.emailAddress}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Phone</Label>
                    <p className="text-sm text-gray-900">{claim.phoneNumber}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Address</Label>
                    <p className="text-sm text-gray-900">
                      {claim.address}, {claim.city}, {claim.state} - {claim.pinCode}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Patient */}
              <Card>
                <CardHeader>
                  <CardTitle>Patient Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Name</Label>
                    <p className="text-sm text-gray-900">{claim.patientFirstName} {claim.patientSurname}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Relationship to Insured</Label>
                    <p className="text-sm text-gray-900 capitalize">{claim.relationshipToInsured}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Gender</Label>
                    <p className="text-sm text-gray-900 capitalize">{claim.patientGender}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Age</Label>
                    <p className="text-sm text-gray-900">
                      {claim.patientAgeYears} years {claim.patientAgeMonths ? `${claim.patientAgeMonths} months` : ''}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Occupation</Label>
                    <p className="text-sm text-gray-900 capitalize">{claim.patientOccupation || 'Not specified'}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Insurance History */}
            <Card>
              <CardHeader>
                <CardTitle>Insurance History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Other Insurance Coverage</Label>
                    <p className="text-sm text-gray-900">{claim.hasOtherInsurance ? 'Yes' : 'No'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Previous Hospitalization (4 years)</Label>
                    <p className="text-sm text-gray-900">{claim.hadPreviousHospitalization ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-6">
            {documents && documents.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {documents.map((doc: any) => (
                  <Card key={doc.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <FileText className="w-5 h-5 text-blue-500" />
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">{doc.fileName}</h4>
                            <p className="text-xs text-gray-500 capitalize">{doc.documentType.replace('_', ' ')}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {(doc.fileSize / 1024 / 1024).toFixed(1)} MB
                        </Badge>
                      </div>
                      
                      {doc.extractedData && (
                        <div className="mb-3 p-2 bg-gray-50 rounded text-xs">
                          <p className="font-medium text-gray-700 mb-1">AI Extracted:</p>
                          {doc.extractedData.totalAmount && (
                            <p className="text-gray-600">Amount: ₹{doc.extractedData.totalAmount}</p>
                          )}
                          {doc.extractedData.diagnosis && (
                            <p className="text-gray-600">Diagnosis: {doc.extractedData.diagnosis}</p>
                          )}
                        </div>
                      )}
                      
                      <Button variant="outline" size="sm" className="w-full">
                        <Download className="w-3 h-3 mr-2" />
                        Download
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No documents uploaded</p>
                </CardContent>
              </Card>
            )}

            {/* Document Checklist */}
            <Card>
              <CardHeader>
                <CardTitle>Document Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Essential Documents</h4>
                    <div className="space-y-2">
                      {[
                        { key: 'hasClaimForm', label: 'Claim form duly signed' },
                        { key: 'hasHospitalMainBill', label: 'Hospital main bill' },
                        { key: 'hasBreakupBill', label: 'Hospital break-up bill' },
                        { key: 'hasPaymentReceipt', label: 'Hospital bill payment receipt' },
                        { key: 'hasDischargeSummary', label: 'Hospital discharge summary' },
                        { key: 'hasPharmacyBill', label: 'Pharmacy bills' },
                      ].map((doc) => (
                        <div key={doc.key} className="flex items-center space-x-2">
                          {claim[doc.key] ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-500" />
                          )}
                          <span className="text-sm text-gray-700">{doc.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Additional Documents</h4>
                    <div className="space-y-2">
                      {[
                        { key: 'hasOperationNotes', label: 'Operation theater notes' },
                        { key: 'hasECG', label: 'ECG reports' },
                        { key: 'hasInvestigationRequest', label: 'Doctor\'s request for investigation' },
                        { key: 'hasInvestigationReports', label: 'Investigation reports' },
                        { key: 'hasPrescriptions', label: 'Doctor\'s prescriptions' },
                        { key: 'hasOtherDocs', label: 'Other documents' },
                      ].map((doc) => (
                        <div key={doc.key} className="flex items-center space-x-2">
                          {claim[doc.key] ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-gray-400" />
                          )}
                          <span className="text-sm text-gray-700">{doc.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Review Tab */}
          <TabsContent value="review" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Agent Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
                    Review Notes
                  </Label>
                  <Textarea
                    id="notes"
                    placeholder="Add your review notes, observations, or reasons for approval/rejection..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className="mt-1"
                  />
                </div>

                {claim.notes && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Previous Notes</Label>
                    <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">{claim.notes}</p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-3 pt-4">
                  <Button
                    variant="destructive"
                    onClick={() => handleUpdateClaim('rejected')}
                    disabled={isUpdating}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    {isUpdating && selectedStatus === 'rejected' ? 'Processing...' : 'Reject Claim'}
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => handleUpdateClaim('more_info_required')}
                    disabled={isUpdating}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {isUpdating && selectedStatus === 'more_info_required' ? 'Processing...' : 'Request More Info'}
                  </Button>
                  
                  <Button
                    onClick={() => handleUpdateClaim('approved')}
                    disabled={isUpdating}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {isUpdating && selectedStatus === 'approved' ? 'Processing...' : 'Approve Claim'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
