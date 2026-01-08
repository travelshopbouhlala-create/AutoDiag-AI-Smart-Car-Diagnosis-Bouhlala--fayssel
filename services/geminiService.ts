import { GoogleGenAI, Type } from "@google/genai";
import { CarDetails, DiagnosisResult, LanguageCode } from "../types";

const getLanguageName = (code: LanguageCode): string => {
  switch (code) {
    case 'ar': return 'Arabic';
    case 'fr': return 'French';
    case 'de': return 'German';
    case 'es': return 'Spanish';
    default: return 'English';
  }
};

export const analyzeCarIssue = async (
  details: CarDetails, 
  language: LanguageCode
): Promise<DiagnosisResult[]> => {
  
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  const languageName = getLanguageName(language);
  
  const prompt = `
    You are an expert master mechanic and automotive engineer with 30 years of experience.
    Diagnose the following car issue accurately.
    
    Vehicle Details:
    - Make: ${details.make}
    - Model: ${details.model}
    - Year: ${details.year}
    
    Symptoms/Description:
    "${details.symptoms}"

    INSTRUCTIONS:
    1. Identify the most likely faults (up to 3).
    2. Explain the technical reasons.
    3. Provide actionable solutions.
    4. Assess severity (Low, Medium, High, Critical).
    
    CRITICAL OUTPUT REQUIREMENT:
    - Respond strictly in ${languageName} language.
    - Return the data as a JSON array matching the schema provided.
    - Do not include markdown formatting or code blocks in the response, just the raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              faultName: { type: Type.STRING, description: "Name of the potential fault in the requested language" },
              description: { type: Type.STRING, description: "Detailed technical explanation in the requested language" },
              causes: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of possible causes in the requested language"
              },
              solutions: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of recommended fixes in the requested language"
              },
              severity: { 
                type: Type.STRING, 
                enum: ["Low", "Medium", "High", "Critical"],
                description: "Severity level. Translate strictly to: 'Low', 'Medium', 'High', or 'Critical' equivalent in target language if possible, otherwise keep English enum values."
              }
            },
            required: ["faultName", "description", "causes", "solutions", "severity"]
          }
        }
      }
    });

    if (response.text) {
      // Clean up potentially wrapped markdown code blocks if the model ignores instruction
      let cleanedText = response.text.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/^```json/, '').replace(/```$/, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/^```/, '').replace(/```$/, '');
      }
      
      return JSON.parse(cleanedText) as DiagnosisResult[];
    }
    
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};