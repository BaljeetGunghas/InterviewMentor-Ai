const Groq = require('groq-sdk');
const { SYSTEM_PROMPT } = require('../utils/prompts');

const groq  = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

const safeJSON = (text) => {
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

const ROLE_LABELS = {
  frontend: 'Frontend Developer', backend: 'Backend Developer',
  fullstack: 'Full Stack Developer', systemdesign: 'System Design', hr: 'HR & Behavioral',
};

/** Internal: call Groq and return text + full usage metadata */
const generateRaw = async (prompt) => {
  const res = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user',   content: prompt },
    ],
    temperature: 0.7,
  });

  const text   = res.choices[0].message.content.trim();
  const usage  = res.usage || {};

  return {
    text,
    __meta: {
      model:            res.model || MODEL,
      promptTokens:     usage.prompt_tokens     || 0,
      completionTokens: usage.completion_tokens || 0,
      totalTokens:      usage.total_tokens      || 0,
      promptSnippet:    prompt.slice(0, 500),
      responseSnippet:  text.slice(0, 500),
    },
  };
};

/** Simple wrapper for callers that only need the text */
const generate = (prompt) => generateRaw(prompt).then(r => r.text);

/* ── generateNextQuestion ──────────────────────────────────────────── */
const generateNextQuestion = async (role, difficulty, index, previousQuestions = []) => {
  const roleLabel = ROLE_LABELS[role] || role;
  const prev = previousQuestions.length
    ? `\nAlready asked:\n${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n`
    : '';

  const prompt =
    `You are a senior technical interviewer conducting a ${difficulty}-level interview for a ${roleLabel} position.
${prev}
Generate question #${index + 1}. Make it unique, do not repeat topics already covered.
Return ONLY the question as a plain string — no JSON, no numbering, no quotes.`;

  const { text, __meta } = await generateRaw(prompt);
  const question = text.replace(/^["']|["']$/g, '');

  // Return { question, __meta } so SSE route can log it
  return { question, __meta };
};

/** Generate all N questions upfront (kept for backward compat) */
const generateQuestions = async (role, difficulty, count = 5) => {
  const questions = [];
  for (let i = 0; i < count; i++) {
    const { question } = await generateNextQuestion(role, difficulty, i, questions);
    questions.push(question);
  }
  return questions;
};

/* ── scoreAnswer ───────────────────────────────────────────────────── */
const scoreAnswer = async (question, answer, role, difficulty) => {
  if (!answer || answer.trim().length < 5) {
    return {
      __data: { score: 0, feedback: 'No answer provided.', strengths: [], improvements: ['Provide a detailed answer.'], keywords: [] },
      __meta: { model: MODEL, promptTokens: 0, completionTokens: 0, totalTokens: 0, promptSnippet: '(skipped — empty answer)', responseSnippet: '' },
    };
  }

  const prompt =
    `You are evaluating an interview answer for a ${role} role at ${difficulty} level.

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

  const { text, __meta } = await generateRaw(prompt);
  return { __data: safeJSON(text), __meta };
};

/* ── summarizeSession ──────────────────────────────────────────────── */
const summarizeSession = async (role, difficulty, answers) => {
  const qa = answers.map((a, i) =>
    `Q${i + 1}: ${a.question}\nAnswer: ${a.answer || '(no answer)'}\nScore: ${a.score}/10`
  ).join('\n\n');

  const prompt =
    `You are summarizing a completed ${difficulty}-level ${role} interview.

${qa}

Return ONLY valid JSON (no markdown):
{
  "overallGrade": "<A|B|C|D|F>",
  "strongTopics": ["<topic>"],
  "weakTopics": ["<topic>"],
  "advice": "<2-3 sentences of actionable improvement advice>"
}`;

  const { text, __meta } = await generateRaw(prompt);
  return {
    __data: safeJSON(text),
    __meta: { ...__meta, questionCount: answers.length },
  };
};

/* ── generateHint ──────────────────────────────────────────────────── */
const generateHint = async (question, role, difficulty) => {
  const prompt =
    `You are a helpful interviewer coaching a candidate during a ${difficulty}-level ${role} interview.

Question: "${question}"

Give a concise hint (1-2 sentences) that nudges them in the right direction without revealing the answer.
Return ONLY the hint as plain text — no JSON, no labels.`;

  const { text, __meta } = await generateRaw(prompt);
  return { __data: text, __meta };
};

module.exports = { generateQuestions, generateNextQuestion, scoreAnswer, summarizeSession, generateHint };
