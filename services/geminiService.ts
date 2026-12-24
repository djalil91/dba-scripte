import { GoogleGenAI, Type } from "@google/genai";
import { DbmsType, ScriptCategory } from "../types";

// NOTE: In a real production app, API calls should be proxied through a backend.
// For this demo, we assume the environment variable is available or the user will understand.
const API_KEY = process.env.API_KEY || ''; 

// Initialize GenAI
const ai = new GoogleGenAI({ apiKey: API_KEY });

export interface GeminiAnalysisResult {
  summary: string;
  suggestedTags: string[];
  detectedDbms: DbmsType;
  suggestedCategory: ScriptCategory;
}

export const analyzeScriptWithGemini = async (code: string): Promise<GeminiAnalysisResult> => {
  if (!API_KEY) {
    throw new Error("Clé API Gemini manquante (process.env.API_KEY).");
  }

  try {
    const model = 'gemini-2.5-flash';
    
    const prompt = `
      Tu es un expert DBA Senior. Analyse le code de script suivant.
      Retourne un résumé concis (en français), une liste de tags pertinents (max 5),
      le type de SGBD (Oracle, SQL Server, PostgreSQL, MySQL, Bash/Shell, PowerShell, Autre),
      et la catégorie la plus appropriée (Backup, Monitoring, Performance, Maintenance, Sécurité, Indexation, Migration, Gestion Utilisateurs, Autre).

      Code du script:
      ${code.substring(0, 30000)}
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Un résumé court de ce que fait le script." },
            suggestedTags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Tags techniques pertinents"
            },
            detectedDbms: { type: Type.STRING, description: "Le SGBD détecté" },
            suggestedCategory: { type: Type.STRING, description: "La catégorie de maintenance" }
          },
          required: ["summary", "suggestedTags", "detectedDbms", "suggestedCategory"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Réponse vide de Gemini");

    const result = JSON.parse(text);

    // Map string response to Enums roughly
    let mappedDbms = DbmsType.OTHER;
    const dbmsStr = result.detectedDbms?.toLowerCase() || '';
    if (dbmsStr.includes('oracle')) mappedDbms = DbmsType.ORACLE;
    else if (dbmsStr.includes('sql server') || dbmsStr.includes('mssql')) mappedDbms = DbmsType.SQL_SERVER;
    else if (dbmsStr.includes('postgre')) mappedDbms = DbmsType.POSTGRESQL;
    else if (dbmsStr.includes('mysql')) mappedDbms = DbmsType.MYSQL;
    else if (dbmsStr.includes('bash') || dbmsStr.includes('sh')) mappedDbms = DbmsType.BASH;
    else if (dbmsStr.includes('power') || dbmsStr.includes('ps1')) mappedDbms = DbmsType.POWERSHELL;

    let mappedCategory = ScriptCategory.OTHER;
    const catStr = result.suggestedCategory?.toLowerCase() || '';
    if (catStr.includes('backup')) mappedCategory = ScriptCategory.BACKUP;
    else if (catStr.includes('monitor')) mappedCategory = ScriptCategory.MONITORING;
    else if (catStr.includes('perf')) mappedCategory = ScriptCategory.PERFORMANCE;
    else if (catStr.includes('maint')) mappedCategory = ScriptCategory.MAINTENANCE;
    else if (catStr.includes('secur')) mappedCategory = ScriptCategory.SECURITY;
    else if (catStr.includes('index')) mappedCategory = ScriptCategory.INDEXING;
    else if (catStr.includes('migra')) mappedCategory = ScriptCategory.MIGRATION;
    else if (catStr.includes('util') || catStr.includes('user')) mappedCategory = ScriptCategory.USER_MGMT;

    return {
      summary: result.summary,
      suggestedTags: result.suggestedTags,
      detectedDbms: mappedDbms,
      suggestedCategory: mappedCategory
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
