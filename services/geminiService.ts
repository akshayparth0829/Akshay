
import { GoogleGenAI, Type } from "@google/genai";
import { UserAnswer, Diagnosis, User } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateDiagnosis(answers: UserAnswer[], overallScore: number, user: User): Promise<Diagnosis> {
  const prompt = `
    Analyze this business health diagnostic for a founder named ${user.name}. 
    Overall Score: ${overallScore}/100.
    
    Detailed Answers:
    ${answers.map(a => `- Category: ${a.category}, Score: ${a.score}/10`).join('\n')}
    
    You are a high-priced, elite, no-nonsense business consultant. 
    Be EXTREMELY BLUNT. Address ${user.name} directly. 
    Tell them exactly what is broken. Use "Founder-to-Founder" language.
    
    Identify the single biggest area where the business is lagging and provide a "Value-Added Solution" — a specific strategic lever or framework they should implement immediately.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER },
            bluntAssessment: { type: Type.STRING, description: "A harsh, direct 2-3 sentence summary of the business state." },
            criticalFixes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  issue: { type: Type.STRING },
                  fix: { type: Type.STRING },
                  urgency: { type: Type.STRING, enum: ['High', 'Medium'] }
                },
                required: ['issue', 'fix', 'urgency']
              }
            },
            hiddenRisks: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            valueAddedSolution: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.STRING }
              },
              required: ['title', 'description', 'impact']
            }
          },
          required: ['overallScore', 'bluntAssessment', 'criticalFixes', 'hiddenRisks', 'nextSteps', 'valueAddedSolution']
        }
      }
    });

    const diagnosis = JSON.parse(response.text);
    return {
      ...diagnosis,
      overallScore 
    };
  } catch (error) {
    console.error("Error generating diagnosis:", error);
    return {
      overallScore,
      bluntAssessment: `Listen ${user.name}, the system is struggling to process your data, but your score of ${overallScore} indicates significant structural fragility. You need to stop firefighting and start building systems.`,
      criticalFixes: [
        { issue: "Lack of Systematization", fix: "Document your top 3 recurring processes today.", urgency: "High" }
      ],
      hiddenRisks: ["Founder burnout", "Operational bottlenecks"],
      nextSteps: ["Audit your calendar", "Identify your 'Single Point of Failure'"],
      valueAddedSolution: {
        title: "The 80/20 Systems Audit",
        description: "Identify the 20% of tasks that cause 80% of your stress and automate or delegate them immediately.",
        impact: "Reduces founder dependency by 40% in 30 days."
      }
    };
  }
}
