import { GoogleGenAI, Modality } from "@google/genai";
import { SYSTEM_PROMPT, DEMO_RESPONSES } from '../constants';
import { Message, Lesson } from '../types';

// Initialize Gemini Client
const apiKey = process.env.API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({ apiKey });
}

// Audio Context for TTS
let audioContext: AudioContext | null = null;

/**
 * Validates the user's code against the lesson objective using AI.
 */
export const validateCodeWithAI = async (
  code: string, 
  lesson: Lesson
): Promise<{ passed: boolean; feedback: string }> => {
  if (!aiClient) {
    // Fallback for demo mode
    const passed = code.toLowerCase().includes(lesson.validationCriteria.split(' ')[0].toLowerCase().replace('<','').replace('>','')); 
    return { 
      passed, 
      feedback: passed ? "Demo mode pass! Nice work." : "Demo mode: Try checking your tags!" 
    };
  }

  try {
    const prompt = `
      Act as a code reviewer.
      Lesson Objective: "${lesson.objective}"
      Validation Criteria: "${lesson.validationCriteria}"
      
      User Code:
      \`\`\`html
      ${code}
      \`\`\`
      
      Task: Check if the code meets the objective.
      Output: JSON object with keys: "passed" (boolean) and "feedback" (string, max 2 sentences, encouraging slang).
    `;

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "{}";
    const result = JSON.parse(text);
    return {
      passed: result.passed ?? false,
      feedback: result.feedback || "Couldn't read that, try again?"
    };

  } catch (error) {
    console.error("Validation Error:", error);
    return { passed: false, feedback: "My brain glitched checking that. Try again?" };
  }
};

/**
 * Generates natural speech using Gemini TTS.
 */
export const generateSpeech = async (text: string): Promise<AudioBuffer | null> => {
  if (!aiClient) return null;

  try {
    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // 'Kore' or 'Puck' are good natural voices
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data");

    // Decode Audio
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
    }

    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const audioBuffer = await audioContext.decodeAudioData(bytes.buffer);
    return audioBuffer;

  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};

/**
 * Chat response generation
 */
export const generateAIResponse = async (
  history: Message[], 
  currentCode: string, 
  userPrompt: string
): Promise<string> => {
  if (!aiClient) {
    const lowerPrompt = userPrompt.toLowerCase();
    for (const [key, response] of Object.entries(DEMO_RESPONSES)) {
      if (lowerPrompt.includes(key)) return response;
    }
    return DEMO_RESPONSES.default;
  }

  try {
    const codeContext = `\n[CURRENT CODE]:\n\`\`\`html\n${currentCode}\n\`\`\``;
    const fullSystemInstruction = SYSTEM_PROMPT + codeContext;

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash-preview',
      contents: [
        ...history.slice(-4).map(m => ({
          role: m.role === 'ai' ? 'model' : 'user',
          parts: [{ text: m.text }]
        })),
        { role: 'user', parts: [{ text: userPrompt }] }
      ],
      config: {
        systemInstruction: fullSystemInstruction,
        temperature: 1, 
        maxOutputTokens: 100,
        thinkingConfig: { thinkingBudget: 0 },
      }
    });

    return response.text || "My brain glitched 💀 Try again?";
  } catch (error) {
    return "Connection error. Check your API key!";
  }
};
