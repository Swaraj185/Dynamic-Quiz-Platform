
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AppError } from '../middleware/errorHandler.js';

// --- Shared prompt templates (same for all providers) ---

const MCQ_PROMPT = `You are a technical interviewer creating a placement Online Assessment.

Generate 10 RANDOM multiple choice questions.

Topic: {{TOPIC}}
Difficulty: {{DIFFICULTY}}

Rules:
- Make questions scenario-based when possible, not basic textbook repeated questions.
- Each question must be unique and test practical understanding.
- Vary question styles: code output, scenario, concept application.

Each question must include:
- question (string)
- options (array of exactly 4 strings)
- correctAnswer (must match one option exactly)
- explanation (2-3 line explanation)

Return strictly valid JSON in this format:

{
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}

Do NOT include any text outside JSON. No markdown code blocks. Only raw JSON.`;

const ANALYSIS_PROMPT = `You are an expert placement mentor.

A student completed an Online Assessment.

Topic: {{TOPIC}}
Score: {{SCORE}} out of 10

Provide performance analysis in strict JSON format:

{
  "overallAssessment": "string",
  "weakAreas": ["string", "string"],
  "improvementSuggestions": ["string", "string"],
  "recommendedTopics": ["string", "string"]
}

Return only valid JSON. No markdown. No text outside JSON.`;

// --- JSON-safe parsing (shared) ---

function extractJSON(text) {
  const trimmed = (text || '').trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) return jsonMatch[0];
  return trimmed;
}

function parseJSONSafe(jsonStr, fallback) {
  try {
    return JSON.parse(jsonStr);
  } catch {
    return fallback;
  }
}

// --- Provider: OpenAI (default) ---


// --- Provider: Gemini (optional) ---

function createGeminiProvider() {
  if (!process.env.GOOGLE_API_KEY) {
    throw new AppError('Gemini API key (GOOGLE_API_KEY) not configured.', 503);
  }
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
  return {
    async complete(prompt, temperature = 0.8) {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: Math.min(1, Math.max(0, temperature)),
          maxOutputTokens: 8192,
        },
      });
      const response = result.response;
      if (!response?.text) throw new AppError('Gemini returned no text.', 502);
      return response.text();
    },
  };
}

// --- Provider selection (same API surface regardless of provider) ---

const PROVIDER = (process.env.LLM_PROVIDER || 'openai').toLowerCase();

function getProvider() {
  if (PROVIDER === 'gemini') return createGeminiProvider();
  return createOpenAIProvider();
}

// --- Public API (unchanged surface) ---

export async function generateMCQs(topic, difficulty) {
  const provider = getProvider();
  const prompt = MCQ_PROMPT
    .replace('{{TOPIC}}', topic)
    .replace('{{DIFFICULTY}}', difficulty);

  try {
    const content = await provider.complete(prompt, 0.8);
    const raw = extractJSON(content);
    const parsed = parseJSONSafe(raw, null);
    if (!parsed?.questions || !Array.isArray(parsed.questions)) {
      throw new AppError('Invalid MCQ response from AI.', 502);
    }
    const questions = parsed.questions.slice(0, 10);
    for (const q of questions) {
      if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 || !q.correctAnswer || !q.explanation) {
        throw new AppError('Invalid question structure from AI.', 502);
      }
    }
    return questions;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(err.message || 'LLM request failed.', 502);
  }
}

export async function getPerformanceAnalysis(topic, score) {
  const provider = getProvider();
  const prompt = ANALYSIS_PROMPT
    .replace('{{TOPIC}}', topic)
    .replace('{{SCORE}}', String(score));

  try {
    const content = await provider.complete(prompt, 0.7);
    const raw = extractJSON(content);
    const parsed = parseJSONSafe(raw, null);
    if (!parsed?.overallAssessment || !Array.isArray(parsed.weakAreas)) {
      throw new AppError('Invalid analysis response from AI.', 502);
    }
    return {
      overallAssessment: parsed.overallAssessment || '',
      weakAreas: Array.isArray(parsed.weakAreas) ? parsed.weakAreas : [],
      improvementSuggestions: Array.isArray(parsed.improvementSuggestions) ? parsed.improvementSuggestions : [],
      recommendedTopics: Array.isArray(parsed.recommendedTopics) ? parsed.recommendedTopics : [],
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(err.message || 'LLM request failed.', 502);
  }
}
