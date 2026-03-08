import { GoogleGenAI, Type } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    // Tenta obter a chave da API de diferentes formas para garantir compatibilidade (Local, AI Studio, Netlify)
    const apiKey = 
      (typeof process !== 'undefined' && process.env && process.env.GEMINI_API_KEY) || 
      ((import.meta as any).env && (import.meta as any).env.VITE_GEMINI_API_KEY) || 
      "";

    if (!apiKey) {
      throw new Error("A chave da API do Gemini não foi encontrada. Por favor, configure-a nas variáveis de ambiente (VITE_GEMINI_API_KEY no Netlify ou GEMINI_API_KEY).");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export interface CorInfo {
  hex: string;
  nome: string;
  significado: string;
}

// Define a interface TypeScript para garantir que a resposta da IA tenha a estrutura correta
export interface NameInfo {
  significado: string;
  origem: string;
  curiosidades: string[];
  personalidade: string;
  versiculoBiblico?: string;
  numeroSorte: number;
  mensagemMotivacional: string;
  paisesUso: number;
  paisesComuns: string[];
  paisesRaros: string[];
  cores: CorInfo[];
  imagemPrompt: string;
}

/**
 * Função responsável por chamar a API do Gemini e gerar as informações sobre o nome.
 * @param name O nome digitado pelo usuário.
 * @returns Uma Promise que resolve com o objeto NameInfo contendo os dados estruturados.
 */
export async function generateNameInfo(name: string): Promise<NameInfo> {
  // Prompt detalhado instruindo a IA sobre o que gerar e o tom a ser utilizado
  const prompt = `Analise o nome "${name}" e forneça as seguintes informações detalhadas e emocionantes:
1. Significado profundo do nome.
2. Origem histórica e cultural.
3. 2 a 3 curiosidades históricas fascinantes sobre pessoas com esse nome ou o nome em si.
4. Traços de personalidade geralmente associados a esse nome.
5. Um versículo bíblico que se relacione com o significado ou a essência do nome (opcional, mas recomendado se houver conexão).
6. Um número da sorte associado à numerologia do nome.
7. Uma mensagem motivacional altamente personalizada, inspiradora e persuasiva para a pessoa com esse nome.
8. Uma estimativa de em quantos países o nome é usado (apenas o número).
9. Uma lista de 2 a 4 países onde o nome é mais comum.
10. Uma lista de 2 a 4 países onde o nome é raro ou inexistente.
11. Uma lista de 2 a 4 cores associadas à energia e personalidade do nome, incluindo o código HEX, o nome da cor e o significado emocional.
12. Um prompt curto em inglês (máximo 10 palavras) para gerar uma imagem abstrata e estética que represente a energia desse nome.

Retorne APENAS um objeto JSON válido com a seguinte estrutura, sem formatação markdown extra:
{
  "significado": "texto",
  "origem": "texto",
  "curiosidades": ["curiosidade 1", "curiosidade 2"],
  "personalidade": "texto",
  "versiculoBiblico": "texto",
  "numeroSorte": 7,
  "mensagemMotivacional": "texto",
  "paisesUso": 50,
  "paisesComuns": ["Brasil", "Portugal"],
  "paisesRaros": ["Japão", "Finlândia"],
  "cores": [
    { "hex": "#FF0000", "nome": "Vermelho", "significado": "Paixão e energia" }
  ],
  "imagemPrompt": "abstract flowing energy warm colors"
}`;

  try {
    const ai = getAiClient();
    // Faz a chamada à API do Gemini utilizando o modelo flash-preview
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        // Força a resposta a ser no formato JSON
        responseMimeType: "application/json",
        // Define o schema exato que a IA deve seguir para a resposta
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            significado: { type: Type.STRING, description: "O significado profundo do nome" },
            origem: { type: Type.STRING, description: "A origem histórica e cultural do nome" },
            curiosidades: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Curiosidades históricas sobre o nome"
            },
            personalidade: { type: Type.STRING, description: "Traços de personalidade associados" },
            versiculoBiblico: { type: Type.STRING, description: "Versículo bíblico relacionado (opcional)" },
            numeroSorte: { type: Type.INTEGER, description: "Número da sorte associado" },
            mensagemMotivacional: { type: Type.STRING, description: "Mensagem motivacional personalizada" },
            paisesUso: { type: Type.INTEGER, description: "Estimativa de em quantos países o nome é usado" },
            paisesComuns: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Países onde é comum" },
            paisesRaros: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Países onde é raro" },
            cores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  hex: { type: Type.STRING },
                  nome: { type: Type.STRING },
                  significado: { type: Type.STRING }
                },
                required: ["hex", "nome", "significado"]
              },
              description: "Cores associadas ao nome"
            },
            imagemPrompt: { type: Type.STRING, description: "Prompt em inglês para imagem abstrata" }
          },
          required: ["significado", "origem", "curiosidades", "personalidade", "numeroSorte", "mensagemMotivacional", "paisesUso", "paisesComuns", "paisesRaros", "cores", "imagemPrompt"]
        }
      }
    });

    // Extrai o texto da resposta
    const text = response.text;
    if (!text) throw new Error("Resposta vazia da API");
    
    // Faz o parse do JSON retornado pela IA para o objeto TypeScript
    return JSON.parse(text) as NameInfo;
  } catch (error: any) {
    console.error("Erro ao gerar informações do nome:", error);
    // Lança o erro real para facilitar a depuração
    throw new Error(error.message || "Não foi possível revelar os segredos do seu nome neste momento. Tente novamente mais tarde.");
  }
}

