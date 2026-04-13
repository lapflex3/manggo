import { GoogleGenAI, Modality, ThinkingLevel, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const models = {
  flash: "gemini-3-flash-preview",
  pro: "gemini-3.1-pro-preview",
  lite: "gemini-3.1-flash-lite-preview",
  image: "gemini-3.1-flash-image-preview",
  live: "gemini-3.1-flash-live-preview",
  video: "veo-3.1-lite-generate-preview",
  musicClip: "lyria-3-clip-preview",
  musicPro: "lyria-3-pro-preview",
};

export async function generateText(prompt: string, useThinking = false) {
  if (!ai) throw new Error("Gemini API Key not found");
  
  const response = await ai.models.generateContent({
    model: useThinking ? models.pro : models.flash,
    contents: prompt,
    config: useThinking ? {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    } : undefined
  });
  
  return response.text;
}

export async function generateImage(prompt: string) {
  if (!ai) throw new Error("Gemini API Key not found");
  
  const response = await ai.models.generateContent({
    model: models.image,
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
        imageSize: "1K"
      }
    }
  });
  
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}

export async function generateMusic(prompt: string, isFullLength = false) {
  if (!ai) throw new Error("Gemini API Key not found");
  
  const response = await ai.models.generateContentStream({
    model: isFullLength ? models.musicPro : models.musicClip,
    contents: prompt,
    config: {
      responseModalities: [Modality.AUDIO]
    }
  });
  
  let audioBase64 = "";
  let mimeType = "audio/wav";
  
  for await (const chunk of response) {
    const parts = chunk.candidates?.[0]?.content?.parts;
    if (!parts) continue;
    for (const part of parts) {
      if (part.inlineData?.data) {
        if (!audioBase64 && part.inlineData.mimeType) {
          mimeType = part.inlineData.mimeType;
        }
        audioBase64 += part.inlineData.data;
      }
    }
  }
  
  if (!audioBase64) return null;
  
  const binary = atob(audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export async function generateVideo(prompt: string) {
  if (!ai) throw new Error("Gemini API Key not found");
  
  const operation = await ai.models.generateVideos({
    model: models.video,
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '1080p',
      aspectRatio: '16:9'
    }
  });
  
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    // In a real app, we'd poll or use a callback. 
    // For this demo, we'll just wait.
  }
  
  return operation.response?.generatedVideos?.[0]?.video?.uri;
}

export async function transcribeAudio(audioBase64: string, mimeType: string) {
  if (!ai) throw new Error("Gemini API Key not found");
  
  const response = await ai.models.generateContent({
    model: models.flash,
    contents: {
      parts: [
        { text: "Transcribe this audio exactly as spoken." },
        { inlineData: { data: audioBase64, mimeType } }
      ]
    }
  });
  
  return response.text;
}
