import { useState } from "react";
import { ClaimForm } from "@/components/claim-form";
import { DocumentUpload } from "@/components/document-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Hospital } from "lucide-react";
import { Link } from "wouter";

export default function HospitalClaim() {
  const [extractedData, setExtractedData] = useState<any>(null);
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([]);
  const [hospitalInfo, setHospitalInfo] = useState({
    hospitalName: '',
    hospitalRegistrationNumber: '',
    nabhAccreditation: '',
    hospitalContactPerson: '',
  });

  const handleDocumentsProcessed = (data: any) => {
    setExtractedData(data.extractedData);
    setUploadedDocuments(data.documents);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-3">
              <Hospital className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Submit Insurance Claim</h1>
              <p className="text-gray-600">Hospital Portal</p>
            </div>
          </div>
          <div className="flex justify-center">
            <Link href="/">
              <Button variant="ghost" className="text-primary-600 hover:text-primary-500">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {/* Hospital Information */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">H</div>
              <CardTitle className="text-xl text-gray-900">Hospital Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="hospitalName">Hospital Name *</Label>
                <Input
                  id="hospitalName"
                  value={hospitalInfo.hospitalName}
                  onChange={(e) => setHospitalInfo({...hospitalInfo, hospitalName: e.target.value})}
                  placeholder="Enter hospital name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="hospitalRegistrationNumber">Registration Number *</Label>
                <Input
                  id="hospitalRegistrationNumber"
                  value={hospitalInfo.hospitalRegistrationNumber}
                  onChange={(e) => setHospitalInfo({...hospitalInfo, hospitalRegistrationNumber: e.target.value})}
                  placeholder="Enter registration number"
                  required
                />
              </div>
              <div>
                <Label htmlFor="nabhAccreditation">NABH Accreditation</Label>
                <Select 
                  value={hospitalInfo.nabhAccreditation}
                  onValueChange={(value) => setHospitalInfo({...hospitalInfo, nabhAccreditation: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select NABH status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="accredited">NABH Accredited</SelectItem>
                    <SelectItem value="not-accredited">Not NABH Accredited</SelectItem>
                    <SelectItem value="pending">Accreditation Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="hospitalContactPerson">Contact Person *</Label>
                <Input
                  id="hospitalContactPerson"
                  value={hospitalInfo.hospitalContactPerson}
                  onChange={(e) => setHospitalInfo({...hospitalInfo, hospitalContactPerson: e.target.value})}
                  placeholder="Enter contact person name"
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Document Upload Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900">Smart Document Processing</CardTitle>
            <p className="text-gray-600">Upload medical documents and let AI pre-fill the claim form</p>
          </CardHeader>
          <CardContent>
            <DocumentUpload onDocumentsProcessed={handleDocumentsProcessed} />
          </CardContent>
        </Card>

        {/* Claim Form */}
        <ClaimForm 
          extractedData={extractedData} 
          uploadedDocuments={uploadedDocuments}
          hospitalInfo={hospitalInfo}
          submittedBy="hospital"
        />
      </div>
    </div>
  );
}
