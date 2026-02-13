import { GoogleGenAI, Type } from "@google/genai";
import { Song } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getSongInsights = async (song: Song): Promise<string> => {
  if (!apiKey) return "API Key is missing. Cannot generate insights.";

  const prompt = `
    Analyze the song "${song.title}" by "${song.artist}". 
    Provide a short, engaging summary (max 3 sentences) about the song's meaning, history, or a fun fact.
    Keep the tone like a cool music DJ.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Could not generate insights.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Gemini is taking a break. Try again later.";
  }
};

export const getRecommendations = async (mood: string, currentSongs: Song[]): Promise<{ title: string; artist: string; reason: string }[]> => {
  if (!apiKey) return [];

  const songList = currentSongs.map(s => `${s.title} by ${s.artist}`).join(", ");
  
  const prompt = `
    The user is in a "${mood}" mood.
    Their current library includes: ${songList.slice(0, 300)}.
    Recommend 3 new songs they might like that fit this mood.
    Return the response as a JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              artist: { type: Type.STRING },
              reason: { type: Type.STRING }
            }
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Recommendation Error:", error);
    return [];
  }
};