import { GoogleGenAI, Type } from "@google/genai";
import { UserBackground, CompanyInfo, AnalysisResponse, ComparisonResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0 && (error.status === 429 || error.message?.includes('429'))) {
      console.warn(`Rate limit hit, retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function analyzeJobOpportunity(
  background: UserBackground,
  company: CompanyInfo
): Promise<AnalysisResponse> {
  const languageName = background.language === 'ko' ? 'Korean' : 'English';
  
  const prompt = `
[User Background]
- Major: ${background.major}
- Experience: ${background.experience}
- Skills: ${background.skills}
- Target Roles: ${background.target_roles}
- Constraints: ${background.constraints}
${background.resumeText ? `\n[Resume Content]\n${background.resumeText}` : ''}

[Company Info]
- Company Name: ${company.company_name}
- Role: ${company.role}

[Job Description]
${company.jd_text}

Analyze the company and role to identify what type of candidate they truly prefer.
Estimate the most likely reasons this candidate would be rejected and suggest improvement actions.
Provide a final decision (APPLY, SKIP, or REVISIT) with detailed reasoning.

Additionally, provide:
1. Resume Gap Analysis: Specific gaps between the user's resume/background and the JD requirements.
2. Resume Improvement Suggestions: Concrete ways to improve the resume for this specific role.
3. Role-Level Insights: Insights about the seniority, culture, and specific expectations of this role level.
4. Actionable Next Steps: A list of clear steps the user should take.

IMPORTANT: You MUST return all text fields in ${languageName}.
`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an AI career decision copilot. Your role is to analyze a job opportunity based on the job description and the user's background, and return a structured decision to support job application strategy. You MUST return your response in valid JSON format only.
        
        STRICT LANGUAGE RULE:
        - If the requested language is Korean, ALL descriptive text and analysis MUST be in Korean. Do not use English except for technical terms that have no Korean equivalent.
        - If the requested language is English, ALL descriptive text and analysis MUST be in English. Do not use Korean under any circumstances.
        
        The requested language is: ${languageName}.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rejection_reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvement_actions: { type: Type.ARRAY, items: { type: Type.STRING } },
            ideal_candidate_profile: { type: Type.STRING },
            hidden_expectations: { type: Type.ARRAY, items: { type: Type.STRING } },
            company: { type: Type.STRING },
            role: { type: Type.STRING },
            decision: { type: Type.STRING, enum: ["APPLY", "SKIP", "REVISIT"] },
            fit_score: { type: Type.NUMBER },
            priority: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
            key_reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            risks: { type: Type.ARRAY, items: { type: Type.STRING } },
            strategy: { type: Type.STRING },
            resume_bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
            next_action: { type: Type.STRING },
            resume_gap_analysis: { type: Type.ARRAY, items: { type: Type.STRING } },
            resume_improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            role_insights: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionable_next_steps: { type: Type.ARRAY, items: { type: Type.STRING } },
            hiring_probability: { type: Type.NUMBER },
          },
          required: [
            "rejection_reasons", "improvement_actions", "ideal_candidate_profile", 
            "hidden_expectations", "company", "role", "decision", "fit_score", 
            "priority", "key_reasons", "strengths", "gaps", "risks", "strategy", 
            "resume_bullets", "next_action", "resume_gap_analysis", "resume_improvements",
            "role_insights", "actionable_next_steps", "hiring_probability"
          ]
        }
      },
    });

    return JSON.parse(response.text);
  });
}

export async function compareJobOpportunities(
  background: UserBackground,
  results: AnalysisResponse[]
): Promise<ComparisonResult> {
  const languageName = background.language === 'ko' ? 'Korean' : 'English';

  const prompt = `
[User Background]
- Major: ${background.major}
- Experience: ${background.experience}
- Skills: ${background.skills}

[Analysis Results to Compare]
${results.map((r, i) => `
Job ${i + 1}: ${r.company} - ${r.role}
- Fit Score: ${r.fit_score}
- Hiring Probability: ${r.hiring_probability}%
- Decision: ${r.decision}
- Key Reasons: ${r.key_reasons.join(', ')}
`).join('\n')}

Based on the above analysis results, provide a side-by-side comparison and a final recommendation on which job the user should prioritize.

IMPORTANT: You MUST return all text fields in ${languageName}.
`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-pro",
      contents: prompt,
      config: {
        systemInstruction: `You are an AI career strategist. Your role is to compare multiple job opportunities for a candidate and provide a clear recommendation on prioritization. You MUST return your response in valid JSON format only.
        
        STRICT LANGUAGE RULE:
        - If the requested language is Korean, ALL descriptive text and comparison MUST be in Korean.
        - If the requested language is English, ALL descriptive text and comparison MUST be in English.
        
        The requested language is: ${languageName}.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendation: { type: Type.STRING },
            rankings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  company_name: { type: Type.STRING },
                  rank: { type: Type.NUMBER },
                  reason: { type: Type.STRING },
                },
                required: ["company_name", "rank", "reason"]
              }
            },
            comparison_summary: { type: Type.STRING },
          },
          required: ["recommendation", "rankings", "comparison_summary"]
        }
      }
    });

    return JSON.parse(response.text);
  });
}

export async function rebuildResume(
  background: UserBackground,
  analysis: AnalysisResponse
): Promise<{ rebuilt_resume: string }> {
  const languageName = background.language === 'ko' ? 'Korean' : 'English';

  const prompt = `
[Original Background/Resume]
- Major: ${background.major}
- Experience: ${background.experience}
- Skills: ${background.skills}
${background.resumeText ? `\n[Full Resume]\n${background.resumeText}` : ''}

[Target Job Analysis]
- Company: ${analysis.company}
- Role: ${analysis.role}
- Ideal Profile: ${analysis.ideal_candidate_profile}
- Strengths to Highlight: ${analysis.strengths.join(', ')}
- Gaps to Address: ${analysis.gaps.join(', ')}
- Resume Improvements: ${analysis.resume_improvements.join(', ')}

Based on the analysis, rebuild the user's resume (or experience summary) to perfectly align with this specific job opportunity. 
Focus on highlighting relevant achievements, using keywords from the JD, and addressing identified gaps.
The output should be a professional, ready-to-use resume text.

IMPORTANT: You MUST return the rebuilt resume in ${languageName}.
`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-pro",
      contents: prompt,
      config: {
        systemInstruction: `You are an expert resume writer. Your goal is to optimize a candidate's resume for a specific job based on a deep analysis. You MUST return your response in valid JSON format only.
        
        STRICT LANGUAGE RULE:
        - If the requested language is Korean, the rebuilt resume MUST be in Korean.
        - If the requested language is English, the rebuilt resume MUST be in English.
        
        The requested language is: ${languageName}.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rebuilt_resume: { type: Type.STRING },
          },
          required: ["rebuilt_resume"]
        }
      }
    });

    return JSON.parse(response.text);
  });
}
