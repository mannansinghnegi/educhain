
import { GoogleGenAI, Type } from "@google/genai";
import { SkillLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateBadgeDetails = async (skillName: string, level: SkillLevel) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a professional, academic description for a skill badge named "${skillName}" at the ${level} level. Include what competencies this badge verifies.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          competencies: { type: Type.ARRAY, items: { type: Type.STRING } },
          visualKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Keywords to describe a futuristic digital NFT badge for this skill" }
        },
        required: ["description", "competencies", "visualKeywords"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const assessSkillKnowledge = async (skillName: string, studentAnswer: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `As an academic assessor, evaluate this student's explanation of the skill "${skillName}". 
    Student explanation: "${studentAnswer}"
    Determine if they demonstrate sufficient understanding to be awarded a badge.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isQualified: { type: Type.BOOLEAN },
          feedback: { type: Type.STRING },
          score: { type: Type.NUMBER, description: "Score from 0 to 100" }
        },
        required: ["isQualified", "feedback", "score"]
      }
    }
  });

  return JSON.parse(response.text);
};
