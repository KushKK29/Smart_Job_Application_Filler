import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, INITIAL_PROFILE } from "../types";

const parseResumePrompt = `
You are an expert Resume Parser. Your job is to extract structured data from the provided resume document.
Focus on extracting:
1. Personal Info: Full Name, Email, Phone, LinkedIn URL, Portfolio URL, Professional Summary. 
   - CRITICAL: Look for Email and Phone in headers, footers, or contact sections. Format phone numbers consistently.
2. Experience: Company, Role, Start/End Dates, Description.
3. Education: Institution, Degree, Branch/Major, Start/End Dates, Grade/CGPA/Percentile.
4. Projects: Extract project names, descriptions, and *specifically* any URLs/Links associated with them (GitHub, Live Demo, etc.). Also extract technologies used if mentioned.
5. Skills: List of strings.
6. Accomplishments: List of key achievements.

Dates should be in "YYYY-MM" format. If currently working/studying, use "Present".
If a field is not found, use empty strings or empty arrays. 
Normalize grades to a short string format (e.g., "3.8/4.0", "90%").
`;

export const extractResumeData = async (base64Data: string, mimeType: string, apiKey?: string): Promise<Partial<UserProfile> | null> => {
  try {
    // Priority: User Provided Key -> Env Variable
    const finalKey = apiKey || process.env.API_KEY;
    
    if (!finalKey) {
      console.error("API Key missing");
      return null;
    }

    const ai = new GoogleGenAI({ apiKey: finalKey });
    
    // We strictly define the schema to ensure consistent JSON output
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: parseResumePrompt
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personalInfo: {
              type: Type.OBJECT,
              properties: {
                fullName: { type: Type.STRING },
                email: { type: Type.STRING },
                phone: { type: Type.STRING },
                linkedin: { type: Type.STRING },
                portfolio: { type: Type.STRING },
                summary: { type: Type.STRING },
              }
            },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  company: { type: Type.STRING },
                  role: { type: Type.STRING },
                  dates: {
                    type: Type.OBJECT,
                    properties: {
                      start: { type: Type.STRING },
                      end: { type: Type.STRING },
                    }
                  },
                  description: { type: Type.STRING },
                }
              }
            },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  institution: { type: Type.STRING },
                  degree: { type: Type.STRING },
                  branch: { type: Type.STRING },
                  dates: {
                    type: Type.OBJECT,
                    properties: {
                      start: { type: Type.STRING },
                      end: { type: Type.STRING },
                    }
                  },
                  grade: { type: Type.STRING },
                }
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  link: { type: Type.STRING },
                  technologies: { type: Type.STRING }
                }
              }
            },
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            accomplishments: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    
    const parsed = JSON.parse(text);
    
    // SANITIZATION: Ensure the data structure matches UserProfile to avoid UI crashes
    // 1. Personal Info
    const sanitized: Partial<UserProfile> = {
      personalInfo: {
        fullName: parsed.personalInfo?.fullName || "",
        email: parsed.personalInfo?.email || "",
        phone: parsed.personalInfo?.phone || "",
        linkedin: parsed.personalInfo?.linkedin || "",
        portfolio: parsed.personalInfo?.portfolio || "",
        summary: parsed.personalInfo?.summary || "",
      },
      experience: [],
      education: [],
      projects: [],
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      accomplishments: Array.isArray(parsed.accomplishments) ? parsed.accomplishments : [],
    };

    // 2. Arrays with IDs
    if (Array.isArray(parsed.experience)) {
      sanitized.experience = parsed.experience.map((e: any) => ({ 
        id: crypto.randomUUID(),
        company: e.company || "",
        role: e.role || "",
        dates: { start: e.dates?.start || "", end: e.dates?.end || "" },
        description: e.description || ""
      }));
    }

    if (Array.isArray(parsed.education)) {
      sanitized.education = parsed.education.map((e: any) => ({ 
        id: crypto.randomUUID(),
        institution: e.institution || "",
        degree: e.degree || "",
        branch: e.branch || "",
        dates: { start: e.dates?.start || "", end: e.dates?.end || "" },
        grade: e.grade || ""
      }));
    }

    if (Array.isArray(parsed.projects)) {
      sanitized.projects = parsed.projects.map((p: any) => ({ 
        id: crypto.randomUUID(),
        name: p.name || "",
        description: p.description || "",
        link: p.link || "",
        technologies: p.technologies || ""
      }));
    }

    return sanitized;

  } catch (error) {
    console.error("Error parsing resume:", error);
    return null;
  }
};