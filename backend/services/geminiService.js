const Groq = require('groq-sdk');
const { SYSTEM_PROMPT } = require('../utils/prompts');
const { loadRoleMap, buildQuestionPlan } = require('../utils/roleConfig');

const groq  = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

const safeJSON = (text) => {
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

const ROLE_LABELS = {
  frontend: 'Frontend Developer', backend: 'Backend Developer',
  fullstack: 'Full Stack Developer', systemdesign: 'System Design',
  hr: 'HR & Behavioral', dsa: 'Data Structures & Algorithms',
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
const generateNextQuestion = async (role, difficulty, index, previousQuestions = [], totalQuestions = 5) => {
  // Load role data from DB (cached)
  const roleMap  = await loadRoleMap();
  const config   = roleMap[role] || roleMap['fullstack'];
  const plan     = buildQuestionPlan(config, difficulty, totalQuestions);
  const { type, skill } = plan[index] || { type: 'conceptual', skill: config.skills[0] };

  const prev = previousQuestions.length
    ? `\nQuestions already asked — DO NOT repeat or overlap these:\n${previousQuestions.map((q, i) => `  ${i + 1}. ${q}`).join('\n')}\n`
    : '';

  const allSkills = config.skills.map((s, i) => `  ${i + 1}. ${s}`).join('\n');

  const typeInstructions = {
    conceptual:
      `Ask a CONCEPTUAL question that tests genuine depth of understanding — not trivia.
Topic: ${skill}
Example style: "How does X work internally?" or "What are the trade-offs between X and Y?"`,

    practical:
      `Ask a PRACTICAL question grounded in real-world engineering decisions.
Topic: ${skill}
Example style: "You are building X — how would you approach Y?" or "What would you do if Z happened in production?"`,

    coding:
      `Ask a CODING question. Format the response in Markdown as follows:

**Problem:** One sentence describing what to implement.

**Example:**
\`\`\`
Input: ...
Output: ...
\`\`\`

**Constraints:**
- Constraint 1 (e.g. 1 ≤ n ≤ 10⁵)
- Constraint 2 (e.g. target time complexity)

Topic: ${skill}
Keep the problem scope small enough to solve in 10-15 minutes. Return ONLY the Markdown — no extra text.`,

    design:
      `Ask a SYSTEM DESIGN question requiring the candidate to architect a real system.
Topic: ${skill}
Example style: "Design a system that handles X at Y scale" or "How would you architect Z?"`,

    scenario:
      `Present a real PRODUCTION SCENARIO and ask how the candidate would diagnose or solve it.
Topic: ${skill}
Example style: "Your API latency spiked 10× — walk me through how you investigate this."`,

    behavioral:
      `Ask a BEHAVIORAL question using the STAR method (Situation, Task, Action, Result).
Topic: ${skill}
Example style: "Tell me about a time when X" or "Describe a situation where you had to Y."`,
  };

  const prompt =
`You are conducting a ${difficulty}-level interview for a ${config.label} position.

## Skills Covered in This Interview
${allSkills}

## This Question — Q${index + 1} of ${totalQuestions}
- Type: ${type.toUpperCase()}
- Focus area: ${skill}

${typeInstructions[type] || typeInstructions.conceptual}

## Quality Rules
- It must be a question that would be asked in a real interview at a top tech company.
- Do NOT ask vague, generic, or textbook-definition questions (e.g. "What is a closure?").
- Prefer questions that reveal how a candidate THINKS and SOLVES PROBLEMS.
- Each question must be meaningfully different from those already asked.
${prev}
${type === 'coding'
  ? 'Return ONLY the Markdown-formatted problem — no extra text, no preamble, no JSON.'
  : 'Return ONLY the question as plain text — no JSON, no numbering, no preamble, no quotes. Maximum 3 sentences.'
}`;

  const { text, __meta } = await generateRaw(prompt);
  const question = text.replace(/^["']|["']$/g, '').trim();

  return { question, __meta, questionType: type, skillArea: skill };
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
  "feedback": "<3-4 bullet points separated by \\n. Each bullet starts with • and covers one specific aspect of the answer quality — accuracy, depth, clarity, or missing concepts. Example: • Correctly identified X but missed Y\\n• The explanation of Z lacked depth\\n• Good use of examples>",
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
