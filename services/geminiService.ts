import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const transcribeAudio = async (audioBase64: string): Promise<string> => {
  try {
    // Clean base64 string if it has headers
    const cleanBase64 = audioBase64.replace(/^data:audio\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'audio/mp3', // Generic container, usually works for webm/mp3/wav blobs
              data: cleanBase64
            }
          },
          {
            text: "Please transcribe the speech in this audio exactly as it is spoken in Arabic. Do not add any introductory text, just the transcription."
          }
        ]
      }
    });

    return response.text?.trim() || "";
  } catch (error) {
    console.error("Transcription error:", error);
    throw error;
  }
};