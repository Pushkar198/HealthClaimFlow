import { useState } from "react";
import { ClaimForm } from "@/components/claim-form";
import { DocumentUpload } from "@/components/document-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CheckCircle, User } from "lucide-react";
import { Link } from "wouter";

export default function CustomerClaim() {
  const [extractedData, setExtractedData] = useState<any>(null);
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([]);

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
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-3">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Submit Insurance Claim</h1>
              <p className="text-gray-600">Individual Customer Portal</p>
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

        {/* AI Document Upload Section */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl text-gray-900">Smart Document Processing</CardTitle>
                <p className="text-gray-600 mt-1">Upload your medical documents and let AI pre-fill your claim form</p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-blue-500 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <DocumentUpload onDocumentsProcessed={handleDocumentsProcessed} />
          </CardContent>
        </Card>

        {/* Claim Form */}
        <ClaimForm 
          extractedData={extractedData} 
          uploadedDocuments={uploadedDocuments}
          submittedBy="customer"
        />
      </div>
    </div>
  );
}
