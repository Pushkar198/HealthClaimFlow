import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Building2, 
  UserCheck, 
  User, 
  Hospital,
  CheckCircle,
  Users,
  FileText,
  Brain
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";

export default function Landing() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-8">
              Welcome to Claim Buddy
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Choose your portal to continue
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <Link href="/admin">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Building2 className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Admin Portal</h3>
                    <p className="text-sm text-gray-600">Manage agents and claims</p>
                  </CardContent>
                </Card>
              </Link>
              
              <Link href="/agent">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <UserCheck className="w-12 h-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Agent Portal</h3>
                    <p className="text-sm text-gray-600">Review and verify claims</p>
                  </CardContent>
                </Card>
              </Link>
              
              <Link href="/customer-claim">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <User className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Customer Portal</h3>
                    <p className="text-sm text-gray-600">Submit insurance claims</p>
                  </CardContent>
                </Card>
              </Link>
              
              <Link href="/hospital-claim">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Hospital className="w-12 h-12 text-red-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Hospital Portal</h3>
                    <p className="text-sm text-gray-600">Submit institutional claims</p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Claim Buddy</h1>
                <p className="text-xs text-gray-500">Health Insurance Claims</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/api/login" className="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium">
                Login
              </a>
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-primary-500 hover:bg-primary-600"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-50 to-blue-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
                Streamline Your <span className="text-primary-600">Health Insurance</span> Claims
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                AI-powered claim processing with automated form filling and seamless verification workflows for hospitals, patients, and insurance professionals.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/customer-claim">
                  <Button size="lg" className="bg-primary-500 hover:bg-primary-600">
                    File a Claim
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => window.location.href = '/api/login'}
                  className="border-primary-500 text-primary-600 hover:bg-primary-50"
                >
                  Staff Login
                </Button>
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Healthcare professionals discussing insurance" 
                className="rounded-xl shadow-2xl w-full h-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Comprehensive Claim Management</h2>
            <p className="text-xl text-gray-600">Built for all stakeholders in the health insurance ecosystem</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Admin Portal */}
            <div className="text-center p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Admin Portal</h3>
              <p className="text-gray-600 text-sm">Manage agents, assign claims, and oversee the entire claim verification process</p>
            </div>
            
            {/* Agent Dashboard */}
            <div className="text-center p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Agent Dashboard</h3>
              <p className="text-gray-600 text-sm">Verify assigned claims with professional medical expertise and documentation review</p>
            </div>
            
            {/* Patient Portal */}
            <div className="text-center p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Patient Portal</h3>
              <p className="text-gray-600 text-sm">Easy claim submission with AI-powered form filling from uploaded documents</p>
            </div>
            
            {/* Hospital Portal */}
            <div className="text-center p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Hospital className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Hospital Portal</h3>
              <p className="text-gray-600 text-sm">Submit cashless and reimbursement claims with integrated billing systems</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Features Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-blue-500 rounded-xl flex items-center justify-center mx-auto mb-6">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">AI-Powered Document Processing</h2>
            <p className="text-xl text-gray-600">Upload your medical documents and let AI automatically pre-fill your claim forms</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Extraction</h3>
              <p className="text-gray-600 text-sm">Automatically extract patient information, treatment details, and billing data from medical documents</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Form Pre-filling</h3>
              <p className="text-gray-600 text-sm">Automatically populate claim forms with extracted data, reducing manual entry and errors</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Brain className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Document Validation</h3>
              <p className="text-gray-600 text-sm">AI validates document consistency and flags potential issues for review</p>
            </div>
          </div>

          <div className="text-center">
            <Link href="/customer-claim">
              <Button size="lg" className="bg-primary-500 hover:bg-primary-600">
                Try AI Document Processing
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
