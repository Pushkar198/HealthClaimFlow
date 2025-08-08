import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { 
  Upload, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Brain,
  X
} from "lucide-react";

interface DocumentUploadProps {
  onDocumentsProcessed: (data: any) => void;
  claimId?: string;
}

export function DocumentUpload({ onDocumentsProcessed, claimId }: DocumentUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const url = claimId ? `/api/claims/${claimId}/documents` : '/api/documents/process';
      
      setIsProcessing(true);
      setUploadProgress(20);

      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      setUploadProgress(60);
      
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      setUploadProgress(90);

      const data = await response.json();
      setUploadProgress(100);
      
      return data;
    },
    onSuccess: (data) => {
      setAiInsights(data.validation);
      onDocumentsProcessed(data);
      setIsProcessing(false);
      setUploadProgress(0);
      
      toast({
        title: "Documents Processed Successfully",
        description: "AI has extracted information and pre-filled the form",
      });
    },
    onError: (error) => {
      setIsProcessing(false);
      setUploadProgress(0);
      
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to process documents",
        variant: "destructive",
      });
    },
  });

  const handleUpload = () => {
    if (files.length === 0) {
      toast({
        title: "No Files Selected",
        description: "Please select files to upload",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('documents', file);
    });

    uploadMutation.mutate(formData);
  };

  const getFileIcon = (file: File) => {
    if (file.type === 'application/pdf') {
      return <FileText className="w-5 h-5 text-red-500" />;
    }
    return <FileText className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive 
            ? 'border-primary-400 bg-primary-50' 
            : 'border-gray-300 hover:border-primary-400'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center space-y-4">
          <Upload className="w-12 h-12 text-gray-400" />
          <div>
            <h3 className="text-lg font-medium text-gray-900">Upload Medical Documents</h3>
            <p className="text-gray-600 mt-1">
              Drag & drop or click to upload hospital bills, discharge summary, prescriptions, and lab reports
            </p>
          </div>
          <Button type="button" variant="outline">
            Choose Files
          </Button>
          <p className="text-sm text-gray-500">
            Supported: PDF, JPG, PNG (Max 10MB each)
          </p>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">Selected Files:</h4>
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                {getFileIcon(file)}
                <div>
                  <p className="text-sm font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeFile(index)}
                className="text-gray-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Button */}
      {files.length > 0 && (
        <Button 
          onClick={handleUpload}
          disabled={uploadMutation.isPending}
          className="w-full bg-primary-500 hover:bg-primary-600"
        >
          {uploadMutation.isPending ? (
            <>
              <Brain className="w-4 h-4 mr-2 animate-pulse" />
              Processing with AI...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Process Documents with AI
            </>
          )}
        </Button>
      )}

      {/* Processing Status */}
      {isProcessing && (
        <Alert className="ai-processing">
          <Brain className="w-4 h-4" />
          <AlertDescription>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">AI Processing Documents...</span>
                <span className="text-sm text-gray-600">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-xs text-gray-600">
                Extracting patient information, treatment details, and billing data
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* AI Insights */}
      {aiInsights && (
        <Alert className={aiInsights.isValid ? "border-green-200 bg-green-50" : "border-orange-200 bg-orange-50"}>
          {aiInsights.isValid ? (
            <CheckCircle className="w-4 h-4 text-green-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-orange-600" />
          )}
          <AlertDescription>
            <div className="space-y-2">
              <h4 className={`font-medium ${aiInsights.isValid ? 'text-green-800' : 'text-orange-800'}`}>
                {aiInsights.isValid ? 'Documents Validated Successfully' : 'Document Issues Detected'}
              </h4>
              
              {aiInsights.issues && aiInsights.issues.length > 0 && (
                <div>
                  <p className="text-sm text-orange-700 font-medium">Issues Found:</p>
                  <ul className="list-disc list-inside text-sm text-orange-700 mt-1">
                    {aiInsights.issues.map((issue: string, index: number) => (
                      <li key={index}>{issue}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {aiInsights.recommendations && aiInsights.recommendations.length > 0 && (
                <div>
                  <p className="text-sm text-blue-700 font-medium">Recommendations:</p>
                  <ul className="list-disc list-inside text-sm text-blue-700 mt-1">
                    {aiInsights.recommendations.map((rec: string, index: number) => (
                      <li key={index}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {aiInsights.isValid && (
                <p className="text-sm text-green-700">
                  Form has been automatically pre-filled based on your uploaded documents. 
                  Please review and confirm the details below.
                </p>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
