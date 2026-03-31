import { 
  type Company, type InsertCompany, type Contact, type InsertContact, type User, type InsertUser, 
  type CrmLead, type InsertCrmLead, type CrmActivity, type InsertCrmActivity, 
  type CrmTask, type InsertCrmTask, type CrmNote, type InsertCrmNote,
  type SearchFilters 
} from "@shared/schema";
import { db } from "./db";
import { randomUUID } from "crypto";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Company operations
  searchCompanies(filters: SearchFilters): Promise<Company[]>;
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  
  // Contact operations
  getContactsByCompany(companyId: string): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: string, updates: Partial<Contact>): Promise<Contact | undefined>;
  
  // User operations
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserCredits(id: string, credits: number): Promise<User | undefined>;
  
  // CRM Lead operations
  getCrmLeads(userId: string): Promise<CrmLead[]>;
  getCrmLead(id: string): Promise<CrmLead | undefined>;
  createCrmLead(lead: InsertCrmLead): Promise<CrmLead>;
  updateCrmLead(id: string, updates: Partial<CrmLead>): Promise<CrmLead | undefined>;
  deleteCrmLead(id: string): Promise<boolean>;
  
  // CRM Activity operations
  getCrmActivities(leadId: string): Promise<CrmActivity[]>;
  createCrmActivity(activity: InsertCrmActivity): Promise<CrmActivity>;
  updateCrmActivity(id: string, updates: Partial<CrmActivity>): Promise<CrmActivity | undefined>;
  
  // CRM Task operations
  getCrmTasks(leadId: string): Promise<CrmTask[]>;
  getCrmTasksByUser(userId: string): Promise<CrmTask[]>;
  createCrmTask(task: InsertCrmTask): Promise<CrmTask>;
  updateCrmTask(id: string, updates: Partial<CrmTask>): Promise<CrmTask | undefined>;
  
  // CRM Note operations
  getCrmNotes(leadId: string): Promise<CrmNote[]>;
  createCrmNote(note: InsertCrmNote): Promise<CrmNote>;
  updateCrmNote(id: string, updates: Partial<CrmNote>): Promise<CrmNote | undefined>;
}

export class DatabaseStorage implements IStorage {
  private companies: Map<string, Company>;
  private contacts: Map<string, Contact>;
  private users: Map<string, User>;

  constructor() {
    this.companies = new Map();
    this.contacts = new Map();
    this.users = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed companies
    const companiesData = [
      {
        name: "TechFlow Solutions",
        industry: "Software Development",
        location: "San Francisco, CA",
        employeeCount: "150-200",
        revenue: "$10M - $50M",
        fundingStage: "Series B",
        technologies: ["React", "Node.js", "AWS", "PostgreSQL"],
        businessModel: "B2B SaaS",
        founded: 2018,
        tagline: "Leading SaaS platform for enterprise automation",
        website: "https://techflow.com",
        linkedinUrl: "https://linkedin.com/company/techflow-solutions",
        phoneNumber: "+1 (555) 100-2000",
        leadScore: 87
      },
      {
        name: "DataVault Inc",
        industry: "Data Analytics",
        location: "Austin, TX",
        employeeCount: "50-100",
        revenue: "$5M - $10M",
        fundingStage: "Series A",
        technologies: ["Python", "Apache Spark", "Tableau", "Snowflake"],
        businessModel: "B2B Analytics",
        founded: 2020,
        tagline: "Advanced data analytics and visualization platform",
        website: "https://datavault.com",
        linkedinUrl: "https://linkedin.com/company/datavault-inc",
        phoneNumber: "+1 (555) 200-3000",
        leadScore: 72
      },
      {
        name: "CloudServe Corp",
        industry: "Cloud Infrastructure",
        location: "Seattle, WA",
        employeeCount: "200+",
        revenue: "$50M - $100M",
        fundingStage: "Series C",
        technologies: ["Kubernetes", "Docker", "AWS", "Terraform"],
        businessModel: "B2B Infrastructure",
        founded: 2017,
        tagline: "Enterprise cloud infrastructure solutions",
        website: "https://cloudserve.com",
        linkedinUrl: "https://linkedin.com/company/cloudserve-corp",
        phoneNumber: "+1 (555) 300-4000",
        leadScore: 68
      },
      {
        name: "FinanceFlow Systems",
        industry: "Finance",
        location: "New York, NY",
        employeeCount: "100-150",
        revenue: "$20M - $50M",
        fundingStage: "Series B",
        technologies: ["Java", "Spring Boot", "Oracle", "Kafka"],
        businessModel: "B2B FinTech",
        founded: 2019,
        tagline: "Modern financial management software",
        website: "https://financeflow.com",
        linkedinUrl: "https://linkedin.com/company/financeflow-systems",
        phoneNumber: "+1 (555) 400-5000",
        leadScore: 85
      },
      {
        name: "HealthTech Innovations",
        industry: "Healthcare",
        location: "Boston, MA",
        employeeCount: "75-100",
        revenue: "$10M - $20M",
        fundingStage: "Series A",
        technologies: ["Vue.js", "Python", "HIPAA Compliance", "MongoDB"],
        businessModel: "B2B Healthcare",
        founded: 2021,
        tagline: "Digital health solutions for modern healthcare",
        website: "https://healthtech.com",
        linkedinUrl: "https://linkedin.com/company/healthtech-innovations",
        phoneNumber: "+1 (555) 500-6000",
        leadScore: 79
      }
    ];

    companiesData.forEach(companyData => {
      const id = randomUUID();
      const company: Company = {
        id,
        ...companyData,
        createdAt: new Date()
      };
      this.companies.set(id, company);

      // Seed contacts for each company
      this.seedContactsForCompany(id, companyData.name, companyData.industry);
    });

    // Seed default user
    const userId = randomUUID();
    const user: User = {
      id: userId,
      name: "John Smith",
      email: "john@company.com",
      credits: 247
    };
    this.users.set(userId, user);
  }

  private seedContactsForCompany(companyId: string, companyName: string, industry: string) {
    const contactsData = [
      {
        name: "Sarah Chen",
        title: "Chief Technology Officer",
        email: "s.chen@" + companyName.toLowerCase().replace(/\s+/g, "") + ".com",
        phone: "+1 (555) 012-3456",
        linkedinUrl: "https://linkedin.com/in/sarahchen",
        officeLocation: "HQ - Executive Floor",
        hierarchyLevel: 5,
        purchaseProbability: "95.00",
        bestContactTime: "9:00 AM - 10:00 AM PST",
        bestContactMethod: "phone",
        matchScore: 95,
        isDecisionMaker: 1,
        aiVerified: 1
      },
      {
        name: "Michael Rodriguez",
        title: "VP of Operations",
        email: "m.rodriguez@" + companyName.toLowerCase().replace(/\s+/g, "") + ".com",
        phone: "+1 (555) 098-7654",
        linkedinUrl: "https://linkedin.com/in/michaelrodriguez",
        officeLocation: "HQ - Operations Floor",
        hierarchyLevel: 4,
        purchaseProbability: "78.00",
        bestContactTime: "10:00 AM - 12:00 PM PST",
        bestContactMethod: "email",
        matchScore: 87,
        isDecisionMaker: 1,
        aiVerified: 0
      },
      {
        name: "Jennifer Park",
        title: "Head of Procurement",
        email: "j.park@" + companyName.toLowerCase().replace(/\s+/g, "") + ".com",
        phone: "+1 (555) 456-7890",
        linkedinUrl: "https://linkedin.com/in/jenniferpark",
        officeLocation: "HQ - Procurement Department",
        hierarchyLevel: 3,
        purchaseProbability: "92.00",
        bestContactTime: "2:00 PM - 4:00 PM PST",
        bestContactMethod: "email",
        matchScore: 82,
        isDecisionMaker: 1,
        aiVerified: 1
      },
      {
        name: "David Kim",
        title: "Senior Director of IT",
        email: "d.kim@" + companyName.toLowerCase().replace(/\s+/g, "") + ".com",
        phone: "+1 (555) 321-0987",
        linkedinUrl: "https://linkedin.com/in/davidkim",
        officeLocation: "HQ - IT Department",
        hierarchyLevel: 4,
        purchaseProbability: "68.00",
        bestContactTime: "10:00 AM - 12:00 PM PST",
        bestContactMethod: "phone",
        matchScore: 78,
        isDecisionMaker: 1,
        aiVerified: 0
      }
    ];

    contactsData.forEach(contactData => {
      const id = randomUUID();
      const contact: Contact = {
        id,
        companyId,
        ...contactData,
        aiAnalysis: null,
        createdAt: new Date()
      };
      this.contacts.set(id, contact);
    });
  }

  async searchCompanies(filters: SearchFilters): Promise<Company[]> {
    let results = Array.from(this.companies.values());

    if (filters.query) {
      const query = filters.query.toLowerCase();
      results = results.filter(company => 
        company.name.toLowerCase().includes(query) ||
        company.industry.toLowerCase().includes(query) ||
        company.location.toLowerCase().includes(query) ||
        (company.tagline && company.tagline.toLowerCase().includes(query)) ||
        (company.businessModel && company.businessModel.toLowerCase().includes(query)) ||
        (company.technologies && company.technologies.some(tech => tech.toLowerCase().includes(query)))
      );
    }

    if (filters.industry && filters.industry !== "All Industries" && filters.industry !== "") {
      results = results.filter(company => company.industry === filters.industry);
    }

    if (filters.location && filters.location !== "All Locations" && filters.location !== "") {
      results = results.filter(company => company.location.includes(filters.location || ""));
    }

    if (filters.companySize && filters.companySize !== "All Sizes" && filters.companySize !== "") {
      results = results.filter(company => company.employeeCount === filters.companySize);
    }

    if (filters.revenue && filters.revenue !== "All Revenue" && filters.revenue !== "") {
      results = results.filter(company => company.revenue === filters.revenue);
    }

    if (filters.fundingStage && filters.fundingStage !== "All Stages" && filters.fundingStage !== "") {
      results = results.filter(company => company.fundingStage === filters.fundingStage);
    }

    if (filters.businessModel && filters.businessModel !== "All Models" && filters.businessModel !== "") {
      results = results.filter(company => company.businessModel === filters.businessModel);
    }

    if (filters.technologies && filters.technologies !== "All Technologies" && filters.technologies !== "") {
      results = results.filter(company => 
        company.technologies && company.technologies.some(tech => 
          tech.toLowerCase().includes(filters.technologies!.toLowerCase())
        )
      );
    }

    if (filters.leadScore && filters.leadScore !== "All Scores" && filters.leadScore !== "") {
      const [min, max] = filters.leadScore === "High (80-100)" ? [80, 100] :
                         filters.leadScore === "Medium (60-79)" ? [60, 79] : [0, 59];
      results = results.filter(company => company.leadScore >= min && company.leadScore <= max);
    }

    // Sort by lead score descending
    results.sort((a, b) => b.leadScore - a.leadScore);

    return results;
  }

  async getCompany(id: string): Promise<Company | undefined> {
    return this.companies.get(id);
  }

  async createCompany(insertCompany: InsertCompany): Promise<Company> {
    const id = randomUUID();
    const company: Company = { 
      ...insertCompany, 
      id,
      leadScore: insertCompany.leadScore || 0,
      createdAt: new Date()
    };
    this.companies.set(id, company);
    return company;
  }

  async getContactsByCompany(companyId: string): Promise<Contact[]> {
    return Array.from(this.contacts.values())
      .filter(contact => contact.companyId === companyId)
      .sort((a, b) => b.matchScore - a.matchScore);
  }

  async getContact(id: string): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = randomUUID();
    const contact: Contact = { 
      ...insertContact, 
      id,
      linkedinUrl: insertContact.linkedinUrl || null,
      matchScore: insertContact.matchScore || 0,
      isDecisionMaker: insertContact.isDecisionMaker || 0,
      aiAnalysis: insertContact.aiAnalysis || null,
      aiVerified: insertContact.aiVerified || 0,
      createdAt: new Date()
    };
    this.contacts.set(id, contact);
    return contact;
  }

  async updateContact(id: string, updates: Partial<Contact>): Promise<Contact | undefined> {
    const contact = this.contacts.get(id);
    if (!contact) return undefined;

    const updatedContact = { ...contact, ...updates };
    this.contacts.set(id, updatedContact);
    return updatedContact;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, credits: insertUser.credits || 100 };
    this.users.set(id, user);
    return user;
  }

  async updateUserCredits(id: string, credits: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, credits };
    this.users.set(id, updatedUser);
    return updatedUser;
  }
}

export const storage = new MemStorage();
