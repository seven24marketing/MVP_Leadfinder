import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { searchFiltersSchema } from "@shared/schema";
import { analyzeContact, batchAnalyzeContacts } from "./services/openai";
import { analyzeCompanyHierarchy, updateContactWithMLData } from "./services/ml-hierarchy";
import { gatherCompanyIntelligence, getTimingSuggestions } from "./services/company-intelligence";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Search companies
  app.get("/api/companies/search", async (req, res) => {
    try {
      const filters = searchFiltersSchema.parse(req.query);
      const companies = await storage.searchCompanies(filters);
      res.json(companies);
    } catch (error) {
      res.status(400).json({ message: "Invalid search parameters" });
    }
  });

  // Get company details
  app.get("/api/companies/:id", async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      res.json(company);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get contacts for a company
  app.get("/api/companies/:id/contacts", async (req, res) => {
    try {
      const contacts = await storage.getContactsByCompany(req.params.id);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Analyze contact with AI
  app.post("/api/contacts/:id/analyze", async (req, res) => {
    try {
      const contact = await storage.getContact(req.params.id);
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }

      const company = await storage.getCompany(contact.companyId);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const analysis = await analyzeContact(
        contact.name,
        contact.title,
        company.name,
        company.industry
      );

      // Update contact with AI analysis
      const analysisText = `Decision Authority: ${analysis.decisionMakingAuthority}/10. ${analysis.keyInsights} Best contact: ${analysis.bestContactMethod} ${analysis.bestContactTiming}. ${analysis.contactRecommendations}`;
      
      await storage.updateContact(contact.id, {
        aiAnalysis: analysisText,
        aiVerified: 1
      });

      res.json({ analysis: analysisText });
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ 
        message: "Failed to analyze contact",
        error: (error as Error).message 
      });
    }
  });

  // Batch analyze contacts for a company
  app.post("/api/companies/:id/analyze-contacts", async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const contacts = await storage.getContactsByCompany(req.params.id);
      
      const contactsToAnalyze = contacts
        .filter(c => !c.aiVerified)
        .map(c => ({
          id: c.id,
          name: c.name,
          title: c.title,
          companyName: company.name,
          companyIndustry: company.industry
        }));

      if (contactsToAnalyze.length === 0) {
        return res.json({ message: "All contacts already analyzed" });
      }

      const results = await batchAnalyzeContacts(contactsToAnalyze);

      // Update contacts with analysis results
      for (const result of results) {
        const analysisText = `Decision Authority: ${result.analysis.decisionMakingAuthority}/10. ${result.analysis.keyInsights} Best contact: ${result.analysis.bestContactMethod} ${result.analysis.bestContactTiming}. ${result.analysis.contactRecommendations}`;
        
        await storage.updateContact(result.contactId, {
          aiAnalysis: analysisText,
          aiVerified: 1
        });
      }

      res.json({ 
        analyzed: results.length,
        message: `Successfully analyzed ${results.length} contacts` 
      });
    } catch (error) {
      console.error("Batch analysis error:", error);
      res.status(500).json({ 
        message: "Failed to analyze contacts",
        error: (error as Error).message 
      });
    }
  });

  // Export contacts as CSV
  app.get("/api/companies/:id/export", async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const contacts = await storage.getContactsByCompany(req.params.id);

      // Generate CSV content
      const csvHeader = "Name,Title,Email,LinkedIn,Match Score,Decision Maker,AI Analysis\n";
      const csvRows = contacts.map(contact => 
        `"${contact.name}","${contact.title}","${contact.email}","${contact.linkedinUrl || ''}","${contact.matchScore}","${contact.isDecisionMaker ? 'Yes' : 'No'}","${(contact.aiAnalysis || '').replace(/"/g, '""')}"`
      ).join('\n');

      const csv = csvHeader + csvRows;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${company.name}_contacts.csv"`);
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Failed to export contacts" });
    }
  });

  // Get user data (for credits display)
  app.get("/api/user", async (req, res) => {
    try {
      // For demo, return the first user
      const users = Array.from((storage as any).users.values());
      const user = users[0];
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ML Hierarchy Analysis
  app.post("/api/companies/:id/ml-hierarchy", async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const contacts = await storage.getContactsByCompany(req.params.id);
      const hierarchy = await analyzeCompanyHierarchy(company, contacts);

      // Update contacts with ML data
      for (const node of hierarchy.hierarchy) {
        const updates = await updateContactWithMLData(node.id, node);
        await storage.updateContact(node.id, updates);
      }

      res.json(hierarchy);
    } catch (error) {
      console.error("ML hierarchy analysis error:", error);
      res.status(500).json({ 
        message: "Failed to analyze company hierarchy",
        error: (error as Error).message 
      });
    }
  });

  // Company Intelligence Gathering
  app.get("/api/companies/:id/intelligence", async (req, res) => {
    try {
      const company = await storage.getCompany(req.params.id);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const contacts = await storage.getContactsByCompany(req.params.id);
      const intelligence = await gatherCompanyIntelligence(company, contacts);
      const timingSuggestions = await getTimingSuggestions(company, intelligence);

      res.json({
        ...intelligence,
        timingSuggestions
      });
    } catch (error) {
      console.error("Intelligence gathering error:", error);
      res.status(500).json({ 
        message: "Failed to gather company intelligence",
        error: (error as Error).message 
      });
    }
  });

  // Executive Profile Search
  app.get("/api/contacts/:id/profile", async (req, res) => {
    try {
      const contact = await storage.getContact(req.params.id);
      if (!contact) {
        return res.status(404).json({ message: "Contact not found" });
      }

      const company = await storage.getCompany(contact.companyId);
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }

      const { searchExecutiveInformation } = await import("./services/web-search");
      const executiveProfile = await searchExecutiveInformation(contact, company);

      res.json(executiveProfile);
    } catch (error) {
      console.error("Executive profile search error:", error);
      res.status(500).json({ 
        message: "Failed to search executive profile",
        error: (error as Error).message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
