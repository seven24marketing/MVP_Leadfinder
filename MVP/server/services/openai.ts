import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface AIAnalysisResult {
  decisionMakingAuthority: number; // 1-10 scale
  contactRecommendations: string;
  bestContactMethod: string;
  bestContactTiming: string;
  keyInsights: string;
}

export async function analyzeContact(
  contactName: string,
  contactTitle: string,
  companyName: string,
  companyIndustry: string
): Promise<AIAnalysisResult> {
  try {
    const prompt = `
    Analyze the following business contact for B2B lead generation purposes:
    
    Contact: ${contactName}
    Title: ${contactTitle}
    Company: ${companyName}
    Industry: ${companyIndustry}
    
    Please provide a comprehensive analysis in JSON format with the following structure:
    {
      "decisionMakingAuthority": [1-10 scale, where 10 is highest authority],
      "contactRecommendations": "[specific advice for engaging this contact]",
      "bestContactMethod": "[email, LinkedIn, phone, etc.]",
      "bestContactTiming": "[best days/times to contact]",
      "keyInsights": "[relevant insights about this person's role and influence]"
    }
    
    Base your analysis on typical responsibilities and decision-making power associated with this title and industry.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert B2B sales analyst. Provide detailed, actionable insights for lead generation professionals."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      decisionMakingAuthority: Math.max(1, Math.min(10, result.decisionMakingAuthority || 5)),
      contactRecommendations: result.contactRecommendations || "Standard business outreach recommended.",
      bestContactMethod: result.bestContactMethod || "Email",
      bestContactTiming: result.bestContactTiming || "Tuesday-Thursday, 9-11 AM",
      keyInsights: result.keyInsights || "Standard decision maker for this role level."
    };
  } catch (error) {
    console.error("OpenAI analysis failed:", error);
    throw new Error("Failed to analyze contact with AI: " + (error as Error).message);
  }
}

export async function batchAnalyzeContacts(contacts: Array<{
  id: string;
  name: string;
  title: string;
  companyName: string;
  companyIndustry: string;
}>): Promise<Array<{ contactId: string; analysis: AIAnalysisResult }>> {
  const results = [];
  
  // Process contacts in batches to avoid rate limits
  for (const contact of contacts) {
    try {
      const analysis = await analyzeContact(
        contact.name,
        contact.title,
        contact.companyName,
        contact.companyIndustry
      );
      results.push({ contactId: contact.id, analysis });
      
      // Small delay to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`Failed to analyze contact ${contact.id}:`, error);
      // Continue with other contacts even if one fails
    }
  }
  
  return results;
}
