import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertClaimSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Shield, Calculator } from "lucide-react";
import { z } from "zod";

interface ClaimFormProps {
  extractedData?: any[];
  uploadedDocuments?: any[];
  hospitalInfo?: any;
  submittedBy: 'customer' | 'hospital';
}

const claimFormSchema = insertClaimSchema.extend({
  patientAgeYears: z.number().min(0).max(150),
  experienceYears: z.number().optional(),
});

export function ClaimForm({ extractedData, uploadedDocuments, hospitalInfo, submittedBy }: ClaimFormProps) {
  const { toast } = useToast();
  const [totalAmount, setTotalAmount] = useState(0);

  const form = useForm<z.infer<typeof claimFormSchema>>({
    resolver: zodResolver(claimFormSchema),
    defaultValues: {
      // Primary Insured Details
      policyNumber: '',
      certificateNumber: '',
      companyId: '',
      surname: '',
      firstName: '',
      middleName: '',
      address: '',
      city: '',
      state: '',
      pinCode: '',
      phoneNumber: '',
      emailAddress: '',
      
      // Insurance History
      hasOtherInsurance: false,
      hadPreviousHospitalization: false,
      
      // Patient Details
      patientSurname: '',
      patientFirstName: '',
      patientMiddleName: '',
      patientGender: '',
      patientAgeYears: 0,
      patientAgeMonths: 0,
      relationshipToInsured: '',
      patientOccupation: '',
      
      // Hospitalization Details
      hospitalName: '',
      roomCategory: 'general',
      hospitalizationReason: 'illness',
      admissionDate: new Date(),
      dischargeDate: new Date(),
      admissionTime: '',
      dischargeTime: '',
      systemOfMedicine: 'allopathy',
      
      // Claim Details
      preHospitalizationExpenses: '0',
      hospitalizationExpenses: '0',
      postHospitalizationExpenses: '0',
      healthCheckupCost: '0',
      ambulanceCharges: '0',
      otherExpenses: '0',
      totalAmount: '0',
      preHospitalizationPeriod: 0,
      postHospitalizationPeriod: 0,
      claimType: 'reimbursement',
      
      // Document Checklist
      hasClaimForm: false,
      hasHospitalMainBill: false,
      hasBreakupBill: false,
      hasPaymentReceipt: false,
      hasDischargeSummary: false,
      hasPharmacyBill: false,
      hasOperationNotes: false,
      hasECG: false,
      hasInvestigationRequest: false,
      hasInvestigationReports: false,
      hasPrescriptions: false,
      hasOtherDocs: false,
      
      // Hospital Info (if applicable)
      ...hospitalInfo,
      
      // Status
      submittedBy,
      status: 'pending',
    },
  });

  // Pre-fill form with AI extracted data
  useEffect(() => {
    if (extractedData && extractedData.length > 0) {
      const data = extractedData[0]; // Use first document's data as primary
      
      if (data.extractedData) {
        const extracted = data.extractedData;
        
        // Pre-fill form fields
        const updates: any = {};
        
        if (extracted.hospitalName) {
          updates.hospitalName = extracted.hospitalName;
        }
        
        if (extracted.patientName) {
          if (extracted.patientName.firstName) updates.patientFirstName = extracted.patientName.firstName;
          if (extracted.patientName.lastName) updates.patientSurname = extracted.patientName.lastName;
          if (extracted.patientName.middleName) updates.patientMiddleName = extracted.patientName.middleName;
        }
        
        if (extracted.admissionDate) {
          updates.admissionDate = new Date(extracted.admissionDate);
        }
        
        if (extracted.dischargeDate) {
          updates.dischargeDate = new Date(extracted.dischargeDate);
        }
        
        if (extracted.totalAmount) {
          updates.hospitalizationExpenses = extracted.totalAmount.toString();
        }
        
        if (extracted.policyNumber) {
          updates.policyNumber = extracted.policyNumber;
        }

        // Apply updates to form
        Object.entries(updates).forEach(([key, value]) => {
          form.setValue(key as any, value);
        });

        // Calculate total
        calculateTotal();
      }
    }
  }, [extractedData, form]);

  // Watch expense fields and recalculate total
  const expenseFields = [
    'preHospitalizationExpenses',
    'hospitalizationExpenses', 
    'postHospitalizationExpenses',
    'healthCheckupCost',
    'ambulanceCharges',
    'otherExpenses'
  ];

  const watchedFields = form.watch(expenseFields as any);

  const calculateTotal = () => {
    const total = expenseFields.reduce((sum, field) => {
      const value = form.getValues(field as any);
      return sum + (parseFloat(value as string) || 0);
    }, 0);
    
    setTotalAmount(total);
    form.setValue('totalAmount', total.toString());
  };

  useEffect(() => {
    calculateTotal();
  }, [watchedFields]);

  const submitClaimMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/claims', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Claim Submitted Successfully",
        description: "Your claim has been submitted and will be reviewed by our agents",
      });
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit claim",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof claimFormSchema>) => {
    submitClaimMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Section A: Primary Insured Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">A</div>
              <CardTitle>Primary Insured Details</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="policyNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Policy Number *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter policy number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="certificateNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Certificate Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter certificate number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="companyId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company/TPA ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter company or TPA ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">Full Name *</Label>
              <div className="grid md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="surname"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="Surname" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="First Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="middleName"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="Middle Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter complete address" rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter city" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>State *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter state" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pinCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pin Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter pin code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number *</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="Enter phone number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="emailAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email ID *</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="Enter email address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Section B: Insurance History */}
        <Card>
          <CardHeader>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">B</div>
              <CardTitle>Insurance History</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="hasOtherInsurance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currently covered by any other Mediclaim/Health Insurance? *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value) => field.onChange(value === 'true')}
                      value={field.value ? 'true' : 'false'}
                      className="flex space-x-6"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="true" id="other-insurance-yes" />
                        <Label htmlFor="other-insurance-yes">Yes</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="false" id="other-insurance-no" />
                        <Label htmlFor="other-insurance-no">No</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="firstInsuranceDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of commencement of first Insurance</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field} 
                        value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                        onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hadPreviousHospitalization"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Previous hospitalization in last four years?</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={(value) => field.onChange(value === 'true')}
                        value={field.value ? 'true' : 'false'}
                        className="flex space-x-6 mt-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="prev-hosp-yes" />
                          <Label htmlFor="prev-hosp-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="prev-hosp-no" />
                          <Label htmlFor="prev-hosp-no">No</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Section C: Patient Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">C</div>
              <CardTitle>Insured Person Details</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">Patient Name *</Label>
              <div className="grid md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="patientSurname"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="Surname" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="patientFirstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="First Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="patientMiddleName"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="Middle Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              <FormField
                control={form.control}
                name="patientGender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex space-x-6 mt-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="male" id="gender-male" />
                          <Label htmlFor="gender-male">Male</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="female" id="gender-female" />
                          <Label htmlFor="gender-female">Female</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="patientAgeYears"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age (Years) *</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Years" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="patientAgeMonths"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age (Months)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Months" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="patientDateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Birth</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field} 
                        value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                        onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="relationshipToInsured"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relationship to Primary Insured *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select relationship" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="self">Self</SelectItem>
                        <SelectItem value="spouse">Spouse</SelectItem>
                        <SelectItem value="child">Child</SelectItem>
                        <SelectItem value="father">Father</SelectItem>
                        <SelectItem value="mother">Mother</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="patientOccupation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Occupation</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select occupation" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="service">Service</SelectItem>
                        <SelectItem value="self-employed">Self Employed</SelectItem>
                        <SelectItem value="homemaker">Home Maker</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="retired">Retired</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Section D: Hospitalization Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">D</div>
              <CardTitle>Hospitalization Details</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="hospitalName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hospital Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter hospital name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="roomCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Category Occupied *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="grid md:grid-cols-4 gap-4 mt-3"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="daycare" id="room-daycare" />
                        <Label htmlFor="room-daycare">Day Care</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="single" id="room-single" />
                        <Label htmlFor="room-single">Single Occupancy</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="twin" id="room-twin" />
                        <Label htmlFor="room-twin">Twin Sharing</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="general" id="room-general" />
                        <Label htmlFor="room-general">3+ Beds per Room</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="hospitalizationReason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hospitalization due to *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        value={field.value}
                        className="space-y-2 mt-3"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="injury" id="reason-injury" />
                          <Label htmlFor="reason-injury">Injury</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="illness" id="reason-illness" />
                          <Label htmlFor="reason-illness">Illness</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="maternity" id="reason-maternity" />
                          <Label htmlFor="reason-maternity">Maternity</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="diseaseDetectionDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Injury/Disease Detection/Delivery</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field} 
                        value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                        onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <FormField
                  control={form.control}
                  name="admissionDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Admission *</FormLabel>
                      <div className="flex space-x-3">
                        <FormControl>
                          <Input 
                            type="date" 
                            className="flex-1"
                            {...field} 
                            value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                            onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : new Date())}
                          />
                        </FormControl>
                        <FormField
                          control={form.control}
                          name="admissionTime"
                          render={({ field }) => (
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                          )}
                        />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div>
                <FormField
                  control={form.control}
                  name="dischargeDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Discharge *</FormLabel>
                      <div className="flex space-x-3">
                        <FormControl>
                          <Input 
                            type="date" 
                            className="flex-1"
                            {...field} 
                            value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                            onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : new Date())}
                          />
                        </FormControl>
                        <FormField
                          control={form.control}
                          name="dischargeTime"
                          render={({ field }) => (
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                          )}
                        />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="systemOfMedicine"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>System of Medicine</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select system of medicine" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="allopathy">Allopathy</SelectItem>
                      <SelectItem value="ayurveda">Ayurveda</SelectItem>
                      <SelectItem value="homeopathy">Homeopathy</SelectItem>
                      <SelectItem value="unani">Unani</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Section E: Claim Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">E</div>
              <CardTitle>Claim Details</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Treatment Expenses Claimed</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="preHospitalizationExpenses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pre-hospitalization expenses (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hospitalizationExpenses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hospitalization expenses (₹) *</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="postHospitalizationExpenses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Post-hospitalization expenses (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="healthCheckupCost"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Health check-up cost (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="ambulanceCharges"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ambulance charges (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="otherExpenses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Other expenses (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900 flex items-center">
                    <Calculator className="w-5 h-5 mr-2" />
                    Total Amount Claimed:
                  </span>
                  <span className="text-2xl font-bold text-primary-600">
                    ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="preHospitalizationPeriod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pre-hospitalization period (days)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="0" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="postHospitalizationPeriod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Post-hospitalization period (days)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="0" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="claimType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Claim Type *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex space-x-6 mt-3"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="reimbursement" id="claim-reimbursement" />
                        <Label htmlFor="claim-reimbursement">Reimbursement</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="cashless" id="claim-cashless" />
                        <Label htmlFor="claim-cashless">Cashless</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Section F: Documents Checklist */}
        <Card>
          <CardHeader>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">F</div>
              <CardTitle>Required Documents</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Essential Documents</h3>
                <div className="space-y-3">
                  {[
                    { name: 'hasClaimForm', label: 'Claim form duly signed' },
                    { name: 'hasHospitalMainBill', label: 'Hospital main bill' },
                    { name: 'hasBreakupBill', label: 'Hospital break-up bill' },
                    { name: 'hasPaymentReceipt', label: 'Hospital bill payment receipt' },
                    { name: 'hasDischargeSummary', label: 'Hospital discharge summary' },
                    { name: 'hasPharmacyBill', label: 'Pharmacy bills' },
                  ].map((doc) => (
                    <FormField
                      key={doc.name}
                      control={form.control}
                      name={doc.name as any}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">
                            {doc.label}
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Documents</h3>
                <div className="space-y-3">
                  {[
                    { name: 'hasOperationNotes', label: 'Operation theater notes' },
                    { name: 'hasECG', label: 'ECG reports' },
                    { name: 'hasInvestigationRequest', label: 'Doctor\'s request for investigation' },
                    { name: 'hasInvestigationReports', label: 'Investigation reports (CT/MRI/USG/HPE)' },
                    { name: 'hasPrescriptions', label: 'Doctor\'s prescriptions' },
                    { name: 'hasOtherDocs', label: 'Others (please specify)' },
                  ].map((doc) => (
                    <FormField
                      key={doc.name}
                      control={form.control}
                      name={doc.name as any}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">
                            {doc.label}
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Section */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                <Shield className="w-5 h-5 text-primary-500" />
                <span>Your information is secure and protected</span>
              </div>
              <Button 
                type="submit" 
                disabled={submitClaimMutation.isPending}
                className="bg-primary-500 hover:bg-primary-600 px-8 py-3 text-lg font-medium"
              >
                {submitClaimMutation.isPending ? 'Submitting...' : 'Submit Claim'}
              </Button>
              <p className="text-xs text-gray-500">
                By submitting this form, you confirm that all information provided is accurate and complete.
              </p>
            </div>
          </CardContent>
        </Card>
      </form>
    </Form>
  );
}
