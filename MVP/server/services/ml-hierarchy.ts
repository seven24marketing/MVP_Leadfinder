import OpenAI from "openai";
import { type Contact, type Company } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface HierarchyNode {
  id: string;
  name: string;
  title: string;
  level: number; // 1-5, where 5 is CEO
  purchaseProbability: number; // 0-100
  parentId?: string;
  children: HierarchyNode[];
  contactInfo: {
    email: string;
    phone?: string;
    linkedinUrl?: string;
    officeLocation?: string;
    bestContactTime: string;
    bestContactMethod: string;
  };
  mlInsights: {
    decisionInfluence: number; // 1-10
    buyingAuthority: number; // 1-10
    urgencyScore: number; // 1-10
    budgetControl: number; // 1-10
    riskProfile: 'low' | 'medium' | 'high';
  };
}

export interface CompanyHierarchy {
  companyId: string;
  companyName: string;
  totalContacts: number;
  hierarchy: HierarchyNode[];
  recommendations: {
    primaryTarget: string; // contact ID
    secondaryTargets: string[]; // contact IDs
    approachStrategy: string;
    timeToDecision: string;
    budgetCycle: string;
  };
}

export async function analyzeCompanyHierarchy(
  company: Company, 
  contacts: Contact[]
): Promise<CompanyHierarchy> {
  try {
    const contactsData = contacts.map(c => ({
      id: c.id,
      name: c.name,
      title: c.title,
      email: c.email,
      phone: c.phone,
      linkedinUrl: c.linkedinUrl,
      officeLocation: c.officeLocation
    }));

    const prompt = `
    Analyze the company hierarchy and purchase decision-making structure for:
    
    Company: ${company.name}
    Industry: ${company.industry}
    Company Size: ${company.employeeCount}
    
    Contacts: ${JSON.stringify(contactsData, null, 2)}
    
    Provide a comprehensive ML-powered analysis in JSON format:
    {
      "hierarchy": [
        {
          "id": "contact_id",
          "name": "Contact Name",
          "title": "Job Title",
          "level": 1-5,
          "purchaseProbability": 0-100,
          "parentId": "parent_contact_id_or_null",
          "contactInfo": {
            "email": "email",
            "phone": "phone_number",
            "linkedinUrl": "linkedin_url",
            "officeLocation": "office_location",
            "bestContactTime": "9:00 AM - 11:00 AM PST",
            "bestContactMethod": "email|phone|linkedin"
          },
          "mlInsights": {
            "decisionInfluence": 1-10,
            "buyingAuthority": 1-10,
            "urgencyScore": 1-10,
            "budgetControl": 1-10,
            "riskProfile": "low|medium|high"
          }
        }
      ],
      "recommendations": {
        "primaryTarget": "contact_id_with_highest_probability",
        "secondaryTargets": ["contact_id_1", "contact_id_2"],
        "approachStrategy": "detailed strategy description",
        "timeToDecision": "estimated timeline",
        "budgetCycle": "Q1|Q2|Q3|Q4 or monthly cycle info"
      }
    }
    
    Base analysis on:
    - Job titles and typical hierarchy levels
    - Decision-making authority by role
    - Budget control and influence
    - Best contact methods by seniority
    - Optimal contact timing by role
    - Purchase probability based on authority and influence
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert ML-powered B2B sales analyst specializing in organizational hierarchy analysis and purchase decision prediction. Provide detailed, data-driven insights."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Process hierarchy to build tree structure
    const hierarchyNodes: HierarchyNode[] = result.hierarchy.map((node: any) => ({
      id: node.id,
      name: node.name,
      title: node.title,
      level: Math.max(1, Math.min(5, node.level || 1)),
      purchaseProbability: Math.max(0, Math.min(100, node.purchaseProbability || 0)),
      parentId: node.parentId || undefined,
      children: [],
      contactInfo: {
        email: node.contactInfo?.email || '',
        phone: node.contactInfo?.phone || undefined,
        linkedinUrl: node.contactInfo?.linkedinUrl || undefined,
        officeLocation: node.contactInfo?.officeLocation || undefined,
        bestContactTime: node.contactInfo?.bestContactTime || '9:00 AM - 11:00 AM PST',
        bestContactMethod: node.contactInfo?.bestContactMethod || 'email'
      },
      mlInsights: {
        decisionInfluence: Math.max(1, Math.min(10, node.mlInsights?.decisionInfluence || 5)),
        buyingAuthority: Math.max(1, Math.min(10, node.mlInsights?.buyingAuthority || 5)),
        urgencyScore: Math.max(1, Math.min(10, node.mlInsights?.urgencyScore || 5)),
        budgetControl: Math.max(1, Math.min(10, node.mlInsights?.budgetControl || 5)),
        riskProfile: ['low', 'medium', 'high'].includes(node.mlInsights?.riskProfile) 
          ? node.mlInsights.riskProfile : 'medium'
      }
    }));

    // Build parent-child relationships
    const nodeMap = new Map(hierarchyNodes.map(n => [n.id, n]));
    hierarchyNodes.forEach(node => {
      if (node.parentId) {
        const parent = nodeMap.get(node.parentId);
        if (parent) {
          parent.children.push(node);
        }
      }
    });

    return {
      companyId: company.id,
      companyName: company.name,
      totalContacts: contacts.length,
      hierarchy: hierarchyNodes,
      recommendations: {
        primaryTarget: result.recommendations?.primaryTarget || hierarchyNodes[0]?.id || '',
        secondaryTargets: result.recommendations?.secondaryTargets || [],
        approachStrategy: result.recommendations?.approachStrategy || 'Standard B2B outreach approach',
        timeToDecision: result.recommendations?.timeToDecision || '4-6 weeks',
        budgetCycle: result.recommendations?.budgetCycle || 'Q4 budget planning'
      }
    };
  } catch (error) {
    console.error("ML hierarchy analysis failed:", error);
    
    // Fallback analysis based on title patterns
    const fallbackHierarchy = generateFallbackHierarchy(company, contacts);
    return fallbackHierarchy;
  }
}

function generateFallbackHierarchy(company: Company, contacts: Contact[]): CompanyHierarchy {
  const hierarchyNodes: HierarchyNode[] = contacts.map(contact => {
    const level = determineLevelFromTitle(contact.title);
    const purchaseProbability = calculatePurchaseProbability(contact.title, level);
    
    return {
      id: contact.id,
      name: contact.name,
      title: contact.title,
      level,
      purchaseProbability,
      parentId: undefined,
      children: [],
      contactInfo: {
        email: contact.email,
        phone: contact.phone || undefined,
        linkedinUrl: contact.linkedinUrl || undefined,
        officeLocation: contact.officeLocation || undefined,
        bestContactTime: getBestContactTimeByLevel(level),
        bestContactMethod: getBestContactMethodByLevel(level)
      },
      mlInsights: {
        decisionInfluence: Math.max(1, level * 2),
        buyingAuthority: level >= 4 ? 9 : level * 2,
        urgencyScore: 5,
        budgetControl: level >= 3 ? 8 : 4,
        riskProfile: level >= 4 ? 'low' : 'medium'
      }
    };
  });

  // Sort by level (highest first)
  hierarchyNodes.sort((a, b) => b.level - a.level);

  return {
    companyId: company.id,
    companyName: company.name,
    totalContacts: contacts.length,
    hierarchy: hierarchyNodes,
    recommendations: {
      primaryTarget: hierarchyNodes[0]?.id || '',
      secondaryTargets: hierarchyNodes.slice(1, 3).map(n => n.id),
      approachStrategy: 'Focus on senior decision makers first, then cascade down to implementers',
      timeToDecision: '4-6 weeks',
      budgetCycle: 'Q4 budget planning'
    }
  };
}

function determineLevelFromTitle(title: string): number {
  const titleLower = title.toLowerCase();
  
  if (titleLower.includes('ceo') || titleLower.includes('chief executive')) return 5;
  if (titleLower.includes('cto') || titleLower.includes('cfo') || titleLower.includes('coo') || titleLower.includes('chief')) return 5;
  if (titleLower.includes('president') || titleLower.includes('founder')) return 5;
  if (titleLower.includes('vp') || titleLower.includes('vice president')) return 4;
  if (titleLower.includes('director') && titleLower.includes('senior')) return 4;
  if (titleLower.includes('director') || titleLower.includes('head of')) return 3;
  if (titleLower.includes('manager') && titleLower.includes('senior')) return 3;
  if (titleLower.includes('manager')) return 2;
  
  return 1;
}

function calculatePurchaseProbability(title: string, level: number): number {
  const titleLower = title.toLowerCase();
  let baseProbability = level * 15; // Base probability based on level
  
  // Boost for procurement/purchasing roles
  if (titleLower.includes('procurement') || titleLower.includes('purchasing')) {
    baseProbability += 20;
  }
  
  // Boost for technology decision makers
  if (titleLower.includes('technology') || titleLower.includes('it') || titleLower.includes('tech')) {
    baseProbability += 10;
  }
  
  // Boost for financial authority
  if (titleLower.includes('finance') || titleLower.includes('budget')) {
    baseProbability += 15;
  }
  
  return Math.max(0, Math.min(100, baseProbability));
}

function getBestContactTimeByLevel(level: number): string {
  if (level >= 4) return '9:00 AM - 10:00 AM PST'; // Executives prefer early morning
  if (level >= 3) return '10:00 AM - 12:00 PM PST'; // Directors mid-morning
  return '2:00 PM - 4:00 PM PST'; // Managers and staff afternoon
}

function getBestContactMethodByLevel(level: number): string {
  if (level >= 4) return 'phone'; // Executives prefer direct calls
  if (level >= 3) return 'email'; // Directors prefer email
  return 'linkedin'; // Lower levels through LinkedIn
}

export async function updateContactWithMLData(
  contactId: string,
  hierarchyNode: HierarchyNode
): Promise<Partial<Contact>> {
  return {
    hierarchyLevel: hierarchyNode.level,
    purchaseProbability: hierarchyNode.purchaseProbability.toString(),
    phone: hierarchyNode.contactInfo.phone || undefined,
    officeLocation: hierarchyNode.contactInfo.officeLocation || undefined,
    bestContactTime: hierarchyNode.contactInfo.bestContactTime,
    bestContactMethod: hierarchyNode.contactInfo.bestContactMethod,
    aiAnalysis: `ML Analysis: ${hierarchyNode.mlInsights.decisionInfluence}/10 influence, ${hierarchyNode.mlInsights.buyingAuthority}/10 authority, ${hierarchyNode.purchaseProbability}% purchase probability. Best contact: ${hierarchyNode.contactInfo.bestContactMethod} at ${hierarchyNode.contactInfo.bestContactTime}. Risk: ${hierarchyNode.mlInsights.riskProfile}`,
    aiVerified: 1
  };
}