// This file contains utility functions for mock data generation
// Note: The application primarily uses backend seeded data rather than frontend mocks

export interface MockCompany {
  id: string;
  name: string;
  industry: string;
  location: string;
  employeeCount: string;
  founded: number;
  tagline: string;
  website: string;
  leadScore: number;
}

export interface MockContact {
  id: string;
  companyId: string;
  name: string;
  title: string;
  email: string;
  linkedinUrl?: string;
  matchScore: number;
  isDecisionMaker: boolean;
  aiAnalysis?: string;
  aiVerified: boolean;
}

// Utility functions for generating consistent mock email addresses
export function generateCompanyEmail(name: string, companyName: string): string {
  const firstName = name.split(' ')[0].toLowerCase();
  const lastName = name.split(' ')[1]?.toLowerCase() || '';
  const domain = companyName.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  
  return `${firstName.charAt(0)}.${lastName}@${domain}.com`;
}

// Utility function for generating LinkedIn URLs
export function generateLinkedInUrl(name: string): string {
  const cleanName = name.toLowerCase().replace(/\s+/g, '');
  return `https://linkedin.com/in/${cleanName}`;
}

// Utility function for determining lead score category
export function getLeadScoreCategory(score: number): 'high' | 'medium' | 'low' {
  if (score >= 80) return 'high';
  if (score >= 60) return 'medium';
  return 'low';
}

// Utility function for getting lead score label
export function getLeadScoreLabel(score: number): string {
  const category = getLeadScoreCategory(score);
  switch (category) {
    case 'high': return 'High Match';
    case 'medium': return 'Medium Match';
    case 'low': return 'Low Match';
  }
}

// Utility function for getting lead score badge color classes
export function getLeadScoreBadgeClasses(score: number): string {
  const category = getLeadScoreCategory(score);
  switch (category) {
    case 'high': return 'bg-success text-white';
    case 'medium': return 'bg-warning text-white';
    case 'low': return 'bg-secondary text-white';
  }
}

// Common decision maker titles for filtering
export const DECISION_MAKER_TITLES = [
  'CEO', 'Chief Executive Officer',
  'CTO', 'Chief Technology Officer',
  'CFO', 'Chief Financial Officer',
  'COO', 'Chief Operating Officer',
  'VP', 'Vice President',
  'Director', 'Senior Director',
  'Head of', 'Manager',
  'Procurement', 'Purchasing'
];

// Common industries for filtering
export const INDUSTRIES = [
  'Software Development',
  'Technology',
  'Healthcare',
  'Finance',
  'Data Analytics',
  'Cloud Infrastructure',
  'Manufacturing',
  'Consulting',
  'E-commerce',
  'Education'
];

// Company size options
export const COMPANY_SIZES = [
  '1-10',
  '11-50',
  '51-200',
  '200+'
];

// Location options
export const LOCATIONS = [
  'United States',
  'California',
  'Texas',
  'New York',
  'Washington',
  'Massachusetts',
  'Illinois',
  'Florida'
];

// Utility function to check if a title indicates decision-making authority
export function isDecisionMakerTitle(title: string): boolean {
  const titleLower = title.toLowerCase();
  return DECISION_MAKER_TITLES.some(dmTitle => 
    titleLower.includes(dmTitle.toLowerCase())
  );
}

// Utility function to calculate match score based on title and other factors
export function calculateMatchScore(title: string, isDecisionMaker: boolean): number {
  let baseScore = 50;
  
  if (isDecisionMaker) {
    baseScore += 30;
  }
  
  const titleLower = title.toLowerCase();
  if (titleLower.includes('chief') || titleLower.includes('ceo')) {
    baseScore += 20;
  } else if (titleLower.includes('vp') || titleLower.includes('vice president')) {
    baseScore += 15;
  } else if (titleLower.includes('director')) {
    baseScore += 10;
  } else if (titleLower.includes('head of') || titleLower.includes('manager')) {
    baseScore += 5;
  }
  
  // Add some randomization to make it more realistic
  const randomFactor = Math.floor(Math.random() * 10) - 5;
  
  return Math.max(0, Math.min(100, baseScore + randomFactor));
}
