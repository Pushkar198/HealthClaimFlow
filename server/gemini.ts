import * as fs from "fs";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ExtractedClaimData {
  hospitalName?: string;
  patientName?: {
    firstName?: string;
    lastName?: string;
    middleName?: string;
  };
  admissionDate?: string;
  dischargeDate?: string;
  totalAmount?: number;
  diagnosis?: string;
  roomType?: string;
  doctorName?: string;
  policyNumber?: string;
  treatments?: string[];
  medications?: string[];
}

export async function extractClaimDataFromDocument(filePath: string, mimeType: string): Promise<ExtractedClaimData> {
  try {
    const fileBytes = fs.readFileSync(filePath);
    
    const prompt = `Analyze this medical document (hospital bill, discharge summary, or medical report) and extract relevant information for health insurance claim processing. Return a JSON object with the following structure:
    
    {
      "hospitalName": "string",
      "patientName": {
        "firstName": "string",
        "lastName": "string", 
        "middleName": "string"
      },
      "admissionDate": "YYYY-MM-DD",
      "dischargeDate": "YYYY-MM-DD",
      "totalAmount": number,
      "diagnosis": "string",
      "roomType": "string",
      "doctorName": "string",
      "policyNumber": "string",
      "treatments": ["array of treatments"],
      "medications": ["array of medications"]
    }
    
    Extract only the information that is clearly visible in the document. Use null for any field that cannot be determined.`;

    const contents = [
      {
        inlineData: {
          data: fileBytes.toString("base64"),
          mimeType: mimeType,
        },
      },
      prompt,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            hospitalName: { type: "string" },
            patientName: {
              type: "object",
              properties: {
                firstName: { type: "string" },
                lastName: { type: "string" },
                middleName: { type: "string" }
              }
            },
            admissionDate: { type: "string" },
            dischargeDate: { type: "string" },
            totalAmount: { type: "number" },
            diagnosis: { type: "string" },
            roomType: { type: "string" },
            doctorName: { type: "string" },
            policyNumber: { type: "string" },
            treatments: {
              type: "array",
              items: { type: "string" }
            },
            medications: {
              type: "array", 
              items: { type: "string" }
            }
          }
        },
      },
      contents: contents,
    });

    const rawJson = response.text;
    
    if (rawJson) {
      const extractedData: ExtractedClaimData = JSON.parse(rawJson);
      return extractedData;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.error("Error extracting claim data:", error);
    throw new Error(`Failed to extract claim data: ${error}`);
  }
}

export async function validateClaimDocuments(documents: Array<{fileName: string, documentType: string, extractedData: any}>): Promise<{
  isValid: boolean;
  issues: string[];
  recommendations: string[];
}> {
  try {
    const prompt = `Analyze these health insurance claim documents and their extracted data to validate the claim. Check for:
    1. Consistency between documents (dates, amounts, patient names)
    2. Required documents presence
    3. Potential red flags or discrepancies
    4. Missing information
    
    Documents: ${JSON.stringify(documents)}
    
    Return a JSON object with:
    {
      "isValid": boolean,
      "issues": ["array of issues found"],
      "recommendations": ["array of recommendations"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            isValid: { type: "boolean" },
            issues: {
              type: "array",
              items: { type: "string" }
            },
            recommendations: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["isValid", "issues", "recommendations"]
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    
    if (rawJson) {
      return JSON.parse(rawJson);
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.error("Error validating documents:", error);
    throw new Error(`Failed to validate documents: ${error}`);
  }
}
