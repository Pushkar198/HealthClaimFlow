import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupSimpleAuth, isAuthenticated, requireRole } from "./simpleAuth";
import { insertAgentSchema, insertClaimSchema, insertDocumentSchema } from "@shared/schema";
import { extractClaimDataFromDocument, validateClaimDocuments } from "./gemini";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed.'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupSimpleAuth(app);

  // Admin routes are now protected with role checks

  // Admin routes
  app.post('/api/admin/agents', requireRole('admin'), async (req: any, res) => {
    try {
      const agentData = insertAgentSchema.parse(req.body);
      const agent = await storage.createAgent(agentData);
      res.json(agent);
    } catch (error) {
      console.error("Error creating agent:", error);
      res.status(400).json({ message: "Failed to create agent" });
    }
  });

  app.get('/api/admin/agents', requireRole('admin'), async (req, res) => {
    try {
      const agents = await storage.getAllAgents();
      res.json(agents);
    } catch (error) {
      console.error("Error fetching agents:", error);
      res.status(500).json({ message: "Failed to fetch agents" });
    }
  });

  app.get('/api/admin/claims', requireRole('admin'), async (req, res) => {
    try {
      const { status } = req.query;
      let claims;
      
      if (status && status !== 'all') {
        claims = await storage.getClaimsByStatus(status as string);
      } else {
        claims = await storage.getAllClaims();
      }
      
      res.json(claims);
    } catch (error) {
      console.error("Error fetching claims:", error);
      res.status(500).json({ message: "Failed to fetch claims" });
    }
  });

  app.post('/api/admin/claims/:claimId/assign', requireRole('admin'), async (req, res) => {
    try {
      const { claimId } = req.params;
      const { agentId } = req.body;
      
      const claim = await storage.assignClaimToAgent(claimId, agentId);
      res.json(claim);
    } catch (error) {
      console.error("Error assigning claim:", error);
      res.status(400).json({ message: "Failed to assign claim" });
    }
  });

  app.get('/api/admin/stats', requireRole('admin'), async (req, res) => {
    try {
      const stats = await storage.getClaimStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Agent routes
  app.get('/api/agent/claims', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const agent = await storage.getAgentByEmail(user?.email || '');
      
      if (!agent) {
        return res.status(403).json({ message: "Access denied. Agent account required." });
      }
      
      const claims = await storage.getClaimsByAgent(agent.id);
      res.json(claims);
    } catch (error) {
      console.error("Error fetching agent claims:", error);
      res.status(500).json({ message: "Failed to fetch claims" });
    }
  });

  app.get('/api/agent/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const agent = await storage.getAgentByEmail(user?.email || '');
      
      if (!agent) {
        return res.status(403).json({ message: "Access denied. Agent account required." });
      }
      
      const stats = await storage.getAgentStats(agent.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching agent stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.put('/api/agent/claims/:claimId', isAuthenticated, async (req: any, res) => {
    try {
      const { claimId } = req.params;
      const { status, notes } = req.body;
      
      const updates: any = { status };
      if (notes) updates.notes = notes;
      if (status === 'approved' || status === 'rejected') {
        updates.reviewedAt = new Date();
      }
      
      const claim = await storage.updateClaim(claimId, updates);
      res.json(claim);
    } catch (error) {
      console.error("Error updating claim:", error);
      res.status(400).json({ message: "Failed to update claim" });
    }
  });

  // Claim submission routes
  app.post('/api/claims', async (req, res) => {
    try {
      const claimData = insertClaimSchema.parse(req.body);
      const claim = await storage.createClaim(claimData);
      res.json(claim);
    } catch (error) {
      console.error("Error creating claim:", error);
      res.status(400).json({ message: "Failed to create claim" });
    }
  });

  app.get('/api/claims/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const claim = await storage.getClaim(id);
      
      if (!claim) {
        return res.status(404).json({ message: "Claim not found" });
      }
      
      res.json(claim);
    } catch (error) {
      console.error("Error fetching claim:", error);
      res.status(500).json({ message: "Failed to fetch claim" });
    }
  });

  // Document upload and processing routes
  app.post('/api/claims/:claimId/documents', upload.array('documents', 10), async (req, res) => {
    try {
      const { claimId } = req.params;
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const uploadedDocuments = [];
      const extractedDataArray = [];

      for (const file of files) {
        // Process each file with Gemini AI
        try {
          const extractedData = await extractClaimDataFromDocument(file.path, file.mimetype);
          
          const documentData = {
            claimId,
            fileName: file.originalname,
            filePath: file.path,
            fileSize: file.size,
            mimeType: file.mimetype,
            documentType: determineDocumentType(file.originalname),
            extractedData,
          };

          const document = await storage.createDocument(documentData);
          uploadedDocuments.push(document);
          extractedDataArray.push({
            fileName: file.originalname,
            documentType: documentData.documentType,
            extractedData,
          });
        } catch (error) {
          console.error(`Error processing file ${file.originalname}:`, error);
          // Continue with other files even if one fails
        }
      }

      // Validate all documents together
      let validation = null;
      if (extractedDataArray.length > 0) {
        try {
          validation = await validateClaimDocuments(extractedDataArray);
        } catch (error) {
          console.error("Error validating documents:", error);
        }
      }

      res.json({
        documents: uploadedDocuments,
        extractedData: extractedDataArray,
        validation,
      });
    } catch (error) {
      console.error("Error uploading documents:", error);
      res.status(500).json({ message: "Failed to upload documents" });
    }
  });

  app.get('/api/claims/:claimId/documents', async (req, res) => {
    try {
      const { claimId } = req.params;
      const documents = await storage.getDocumentsByClaimId(claimId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.get('/api/documents/:id/download', async (req, res) => {
    try {
      const { id } = req.params;
      const documents = await storage.getDocumentsByClaimId(''); // This needs to be fixed to get by document ID
      // For now, return error as we need to implement getDocumentById
      res.status(501).json({ message: "Document download not implemented" });
    } catch (error) {
      console.error("Error downloading document:", error);
      res.status(500).json({ message: "Failed to download document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function determineDocumentType(fileName: string): string {
  const lowerName = fileName.toLowerCase();
  
  if (lowerName.includes('bill') || lowerName.includes('invoice')) {
    return 'hospital_bill';
  } else if (lowerName.includes('discharge') || lowerName.includes('summary')) {
    return 'discharge_summary';
  } else if (lowerName.includes('prescription') || lowerName.includes('medicine')) {
    return 'prescription';
  } else if (lowerName.includes('lab') || lowerName.includes('test') || lowerName.includes('report')) {
    return 'lab_report';
  } else if (lowerName.includes('xray') || lowerName.includes('mri') || lowerName.includes('ct')) {
    return 'imaging_report';
  } else {
    return 'other';
  }
}
