import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Classification, GroundingSource } from '../types';
import { Language } from '../utils/translations';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const languageMap: Record<Language, string> = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi",
};

export const analyzeNewsText = async (newsText: string, language: Language): Promise<AnalysisResult> => {
  const targetLanguage = languageMap[language];
  try {
    const prompt = `Analyze the provided news text for authenticity. Fact-check using Google Search and provide your analysis in ${targetLanguage}. The news text is: "${newsText}"`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classification: {
              type: Type.STRING,
              enum: Object.values(Classification),
              description: "Classification of the news text: REAL, FAKE, or UNCERTAIN."
            },
            reasoning: {
              type: Type.STRING,
              description: `Your reasoning for the classification, in ${targetLanguage}.`
            },
            topic: {
              type: Type.STRING,
              description: `The main topic of the news text, in ${targetLanguage}.`
            },
            keywords: {
              type: Type.ARRAY,
              items: { 
                type: Type.STRING 
              },
              description: `A list of relevant keywords from the text, in ${targetLanguage}.`
            }
          },
          required: ["classification", "reasoning", "topic", "keywords"]
        }
      },
    });

    const parsedData = JSON.parse(response.text);

    const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web)
      .filter((source: any): source is GroundingSource => source && source.uri && source.title) ?? [];

    const result: AnalysisResult = {
      ...parsedData,
      sources: sources.length > 0 ? sources : undefined,
    };
    
    if (result.classification && result.reasoning && Object.values(Classification).includes(result.classification)) {
      return result;
    } else {
      console.error("Invalid data structure from AI:", result);
      throw new Error("Invalid or incomplete response format from AI.");
    }

  } catch (error) {
    console.error("Error analyzing news text:", error);
    if (error instanceof SyntaxError) {
       throw new Error("The AI returned a malformed response that could not be parsed as JSON. Please try again.");
    }
    throw new Error("Failed to get analysis from AI. Please check your network or try again.");
  }
};