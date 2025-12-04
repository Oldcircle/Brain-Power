import { GoogleGenAI, Type } from "@google/genai";
import { BeatMap, Note } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBeatMap = async (promptText: string): Promise<BeatMap> => {
  const model = "gemini-2.5-flash";

  const systemInstruction = `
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
    
    Return a JSON object matching the Schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Create a beatmap for this text: "${promptText}". Make it fun and energetic!`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            bpm: { type: Type.NUMBER },
            duration: { type: Type.NUMBER, description: "Total duration in milliseconds" },
            notes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.NUMBER },
                  lane: { type: Type.INTEGER, description: "0 to 3" },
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
    
    const data = JSON.parse(text);
    
    // Post-processing to add IDs
    const notes: Note[] = data.notes.map((n: any, index: number) => ({
      ...n,
      id: `note-${index}-${Date.now()}`,
      hit: false,
      missed: false
    })).sort((a: Note, b: Note) => a.time - b.time);

    return {
      title: data.title,
      bpm: data.bpm,
      duration: data.duration,
      notes
    };

  } catch (error) {
    console.error("Gemini generation failed:", error);
    // Fallback beatmap
    return {
      title: "Fallback Beat",
      bpm: 120,
      duration: 5000,
      notes: [
        { id: '1', time: 1000, lane: 0 },
        { id: '2', time: 1500, lane: 1 },
        { id: '3', time: 2000, lane: 2 },
        { id: '4', time: 2500, lane: 3 },
      ]
    };
  }
};
