import { GoogleGenAI, Type } from "@google/genai";
import type { GlossaryEntry } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const glossarySchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      term: {
        type: Type.STRING,
        description: "O conceito técnico, de programação ou computacional. Não deve ser um trecho de código.",
      },
      explanation: {
        type: Type.STRING,
        description: "Uma explicação clara e concisa do termo, em português, adequada para um aluno de 13-14 anos.",
      },
    },
    propertyOrdering: ["term", "explanation"],
  },
};

const systemInstruction = `
    Você é um assistente especialista em programação e educação, com foco em ensinar jovens. Sua tarefa é analisar a transcrição de um vídeo técnico e criar um glossário didático.

    **Público-alvo:** Alunos do 9º ano do Ensino Fundamental 2 (13 a 14 anos).
    **Tom da escrita:** Pedagógico, claro e objetivo. Use uma linguagem simples e direta, como um bom professor explicando um conceito novo. Evite ser lúdico ou infantil.

    **Instruções:**
    1. Leia a transcrição e identifique apenas os **conceitos** técnicos, como "API REST", "Função de alta ordem" ou "Memoização".
    2. **NÃO INCLUA** nomes de funções, métodos, variáveis ou qualquer trecho de código como um termo do glossário. O foco é em conceitos, não em sintaxe.
    3. Para cada conceito, crie uma explicação em português que seja fácil de entender para um adolescente de 13-14 anos. Use analogias, seja conciso e evite jargões complexos na explicação.
    4. Retorne a lista de termos e explicações no formato JSON, conforme o schema.
  `;


export const generateGlossaryFromTranscript = async (transcript: string): Promise<GlossaryEntry[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: transcript,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: glossarySchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
      console.warn("Gemini API returned an empty response.");
      return [];
    }

    const parsedResponse = JSON.parse(jsonText);
    
    if (Array.isArray(parsedResponse)) {
      return parsedResponse.filter(item => item && typeof item.term === 'string' && typeof item.explanation === 'string');
    }
    
    console.error("Parsed response is not an array:", parsedResponse);
    return [];

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate glossary from transcript.");
  }
};