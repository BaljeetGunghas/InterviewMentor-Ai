const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' });

const safeJSON = (text) => {
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

/**
 * Generate N questions for a role/difficulty in one call
 */
const generateQuestions = async (role, difficulty, count = 5) => {
  const roleLabel = {
    frontend: 'Frontend Developer',
    backend: 'Backend Developer',
    fullstack: 'Full Stack Developer',
    systemdesign: 'System Design',
    hr: 'HR & Behavioral',
  }[role] || role;

  const prompt = `You are a senior technical interviewer conducting a ${difficulty}-level interview for a ${roleLabel} position.

Generate exactly ${count} interview questions. Mix technical depth with practical scenarios.
Return ONLY a valid JSON array of strings, no markdown, no numbering, no extra text:
["question 1", "question 2", ...]`;

  const result = await model.generateContent(prompt);
  return safeJSON(result.response.text().trim());
};

/**
 * Score a single answer 0–10 with structured feedback
 */
const scoreAnswer = async (question, answer, role, difficulty) => {
  if (!answer || answer.trim().length < 5) {
    return { score: 0, feedback: 'No answer provided.', strengths: [], improvements: ['Provide a detailed answer.'], keywords: [] };
  }

  const prompt = `You are evaluating an interview answer for a ${role} role at ${difficulty} level.

Question: "${question}"
Candidate's Answer: "${answer}"

Score strictly and return ONLY valid JSON (no markdown):
{
  "score": <integer 0-10>,
  "feedback": "<2-3 sentence summary of the answer quality>",
  "strengths": ["<what was good>"],
  "improvements": ["<what was missing or could be better>"],
  "keywords": ["<key terms a good answer should include>"]
}`;

  const result = await model.generateContent(prompt);
  return safeJSON(result.response.text().trim());
};

/**
 * Generate final session summary after all answers
 */
const summarizeSession = async (role, difficulty, answers) => {
  const qa = answers.map((a, i) => `Q${i + 1}: ${a.question}\nAnswer: ${a.answer || '(no answer)'}\nScore: ${a.score}/10`).join('\n\n');

  const prompt = `You are summarizing a completed ${difficulty}-level ${role} interview.

${qa}

Return ONLY valid JSON (no markdown):
{
  "overallGrade": "<A|B|C|D|F>",
  "strongTopics": ["<topic>"],
  "weakTopics": ["<topic>"],
  "advice": "<2-3 sentences of actionable improvement advice>"
}`;

  const result = await model.generateContent(prompt);
  return safeJSON(result.response.text().trim());
};

module.exports = { generateQuestions, scoreAnswer, summarizeSession };
