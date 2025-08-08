import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupSimpleAuth, isAuthenticated, requireRole } from "./simpleAuth";
import { simpleStorage } from "./simpleStorage";
import { extractClaimDataFromDocument } from "./gemini";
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

  // Admin routes
  app.get('/api/admin/stats', requireRole('admin'), async (req, res) => {
    try {
      const stats = simpleStorage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/admin/claims', requireRole('admin'), async (req, res) => {
    try {
      const claims = simpleStorage.getAllClaims();
      res.json(claims);
    } catch (error) {
      console.error("Error fetching claims:", error);
      res.status(500).json({ message: "Failed to fetch claims" });
    }
  });

  app.get('/api/admin/agents', requireRole('admin'), async (req, res) => {
    try {
      const agents = simpleStorage.getAllAgents();
      res.json(agents);
    } catch (error) {
      console.error("Error fetching agents:", error);
      res.status(500).json({ message: "Failed to fetch agents" });
    }
  });

  app.post('/api/admin/agents', requireRole('admin'), async (req, res) => {
    try {
      const agent = simpleStorage.createAgent(req.body);
      res.json(agent);
    } catch (error) {
      console.error("Error creating agent:", error);
      res.status(400).json({ message: "Failed to create agent" });
    }
  });

  app.post('/api/admin/claims/:claimId/assign', requireRole('admin'), async (req, res) => {
    try {
      const { claimId } = req.params;
      const { agentId } = req.body;
      const claim = simpleStorage.assignClaimToAgent(claimId, agentId);
      res.json(claim);
    } catch (error) {
      console.error("Error assigning claim:", error);
      res.status(400).json({ message: "Failed to assign claim" });
    }
  });

  // Agent routes
  app.get('/api/agent/stats', isAuthenticated, async (req: any, res) => {
    try {
      // For demo purposes, use agent ID 1
      const stats = simpleStorage.getAgentStats('1');
      res.json(stats);
    } catch (error) {
      console.error("Error fetching agent stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/agent/claims', isAuthenticated, async (req, res) => {
    try {
      // For demo purposes, use agent ID 1
      const claims = simpleStorage.getClaimsByAgent('1');
      res.json(claims);
    } catch (error) {
      console.error("Error fetching agent claims:", error);
      res.status(500).json({ message: "Failed to fetch claims" });
    }
  });

  app.put('/api/agent/claims/:claimId', isAuthenticated, async (req, res) => {
    try {
      const { claimId } = req.params;
      const { status, notes } = req.body;
      const claim = simpleStorage.updateClaimStatus(claimId, status, notes);
      res.json(claim);
    } catch (error) {
      console.error("Error updating claim:", error);
      res.status(400).json({ message: "Failed to update claim" });
    }
  });

  // Public claim submission routes
  app.post('/api/claims', async (req, res) => {
    try {
      const claim = simpleStorage.createClaim(req.body);
      res.json(claim);
    } catch (error) {
      console.error("Error creating claim:", error);
      res.status(400).json({ message: "Failed to create claim" });
    }
  });

  // Document upload and AI processing
  app.post('/api/claims/:claimId/documents', upload.array('documents', 10), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const extractedDataArray = [];

      for (const file of files) {
        try {
          const extractedData = await extractClaimDataFromDocument(file.path, file.mimetype);
          extractedDataArray.push({
            fileName: file.originalname,
            extractedData,
          });
        } catch (error) {
          console.error(`Error processing file ${file.originalname}:`, error);
          extractedDataArray.push({
            fileName: file.originalname,
            error: 'Failed to process document',
          });
        }
      }

      res.json({
        success: true,
        processedFiles: extractedDataArray.length,
        extractedData: extractedDataArray,
      });
    } catch (error) {
      console.error("Error uploading documents:", error);
      res.status(500).json({ message: "Failed to upload documents" });
    }
  });

  // Get claim by ID
  app.get('/api/claims/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const claims = simpleStorage.getAllClaims();
      const claim = claims.find(c => c.id === id);
      
      if (!claim) {
        return res.status(404).json({ message: "Claim not found" });
      }
      
      res.json(claim);
    } catch (error) {
      console.error("Error fetching claim:", error);
      res.status(500).json({ message: "Failed to fetch claim" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}