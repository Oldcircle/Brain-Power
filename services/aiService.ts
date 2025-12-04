import { GoogleGenAI, Type } from "@google/genai";
import { BeatMap, Note, ModelConfig } from "../types";

// Helper to normalize Base URLs
const getBaseUrl = (config: ModelConfig) => {
  if (config.baseUrl && config.baseUrl.trim() !== '') {
    return config.baseUrl.replace(/\/$/, '');
  }
  switch (config.provider) {
    case 'openai': return 'https://api.openai.com/v1';
    case 'deepseek': return 'https://api.deepseek.com'; // Common endpoint
    case 'anthropic': return 'https://api.anthropic.com/v1';
    case 'ollama': return 'http://localhost:11434/v1';
    case 'google': return ''; // Not used for SDK
    default: return 'https://api.openai.com/v1';
  }
};

const SYSTEM_PROMPT = `
You are a professional rhythm game level designer (beatmapper). 
Your task is to take a text phrase (which might be lyrics, random letters, or a meme like 'O-oooooooooo AAA E-A-A-I-A-U') and convert it into a rhythm game level (beatmap).

Rules:
1. Analyze the syllable count and rhythmic potential of the text.
2. Map syllables or beats to 4 distinct lanes (0, 1, 2, 3).
3. Generate a sequence of notes.
4. Set a high energy BPM (around 130-160) unless the text suggests otherwise.
5. The 'time' in the output is the millisecond offset from the start of the song.
6. Ensure the notes are playable (not too many at the exact same time, but simultaneous notes (chords) are okay for emphasis).
7. Total duration should be reasonable for the amount of text (e.g., 10-30 seconds).

IMPORTANT: Return ONLY valid JSON. No markdown formatting.
JSON Schema:
{
  "title": "string",
  "bpm": number,
  "duration": number (total ms),
  "notes": [
    { "time": number, "lane": number (0-3) }
  ]
}
`;

export const generateBeatMap = async (promptText: string, config: ModelConfig): Promise<BeatMap> => {
  console.log("Generating with config:", config);
  
  // Strategy: Google SDK vs Standard Fetch (OpenAI Compatible)
  if (config.provider === 'google') {
    return generateWithGemini(promptText, config);
  } else if (config.provider === 'anthropic') {
    return generateWithClaude(promptText, config);
  } else {
    // OpenAI, DeepSeek, Ollama, Custom (assuming OpenAI compatible)
    return generateWithOpenAICompatible(promptText, config);
  }
};

// --- Google Gemini Implementation ---
const generateWithGemini = async (promptText: string, config: ModelConfig): Promise<BeatMap> => {
  const apiKey = config.apiKey || process.env.API_KEY;
  if (!apiKey) throw new Error("Missing API Key for Gemini");

  const ai = new GoogleGenAI({ apiKey });
  
  // Use user selected model or default
  const modelName = config.modelName || "gemini-2.5-flash";

  const response = await ai.models.generateContent({
    model: modelName,
    contents: `Create a beatmap for this text: "${promptText}". Make it fun and energetic!`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          bpm: { type: Type.NUMBER },
          duration: { type: Type.NUMBER },
          notes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.NUMBER },
                lane: { type: Type.INTEGER },
              },
              required: ["time", "lane"]
            }
          }
        },
        required: ["title", "bpm", "notes", "duration"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return parseResponse(text);
};

// --- OpenAI / DeepSeek / Ollama Implementation ---
const generateWithOpenAICompatible = async (promptText: string, config: ModelConfig): Promise<BeatMap> => {
  const apiKey = config.apiKey || "sk-placeholder"; // Ollama might not need key
  const baseUrl = getBaseUrl(config);
  const modelName = config.modelName || "gpt-3.5-turbo";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`
  };

  const body = {
    model: modelName,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Create a beatmap for this text: "${promptText}"` }
    ],
    // Some providers like Ollama or older models might error on response_format, 
    // but most modern ones support it or just ignore it. 
    // We try to use json_object if possible, or rely on prompt instruction.
    response_format: { type: "json_object" },
    temperature: 0.7
  };

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API Error ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("No content in response");

    return parseResponse(content);
  } catch (e) {
    console.error("OpenAI Compatible API Failed", e);
    throw e;
  }
};

// --- Claude Implementation ---
const generateWithClaude = async (promptText: string, config: ModelConfig): Promise<BeatMap> => {
   const apiKey = config.apiKey;
   const baseUrl = getBaseUrl(config);
   const modelName = config.modelName || "claude-3-haiku-20240307";

   // Claude requires slightly different headers and body
   // Note: Browser-based calls to Anthropic might fail CORS without a proxy.
   const headers = {
     "x-api-key": apiKey,
     "anthropic-version": "2023-06-01",
     "content-type": "application/json",
     "dangerously-allow-browser": "true" // This header is sometimes needed for client-side demos but not standard API
   };

   const body = {
     model: modelName,
     system: SYSTEM_PROMPT,
     messages: [
        { role: "user", content: `Create a beatmap for this text: "${promptText}"` }
     ],
     max_tokens: 4000
   };

   const res = await fetch(`${baseUrl}/messages`, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
   });
   
   if (!res.ok) {
     const t = await res.text();
     throw new Error(`Claude API Error: ${t}`);
   }
   
   const data = await res.json();
   const content = data.content?.[0]?.text;
   return parseResponse(content);
};


// --- Shared Parser ---
const parseResponse = (jsonString: string): BeatMap => {
  try {
    // Clean markdown code blocks if present
    const cleanStr = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(cleanStr);
    
    const notes: Note[] = data.notes.map((n: any, index: number) => ({
      ...n,
      id: `note-${index}-${Date.now()}`,
      hit: false,
      missed: false
    })).sort((a: Note, b: Note) => a.time - b.time);

    return {
      title: data.title || "Unknown Track",
      bpm: data.bpm || 120,
      duration: data.duration || 10000,
      notes
    };
  } catch (e) {
    console.error("JSON Parse Error", e);
    throw new Error("Failed to parse AI response");
  }
};
