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
    temperature: 0.5,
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

  // Role-specific real question examples to anchor the model
  const roleExamples = {
    frontend: {
      conceptual: [
        'React reconciliation uses a virtual DOM diffing algorithm — walk me through how it decides whether to re-use or replace a node.',
        'What is the difference between useCallback and useMemo, and when does each actually improve performance?',
        'Explain how the CSS cascade resolves conflicting rules — specificity, origin, and !important.',
        'How does a browser\'s event loop handle microtasks vs macrotasks, and what does that mean for Promise resolution order?',
      ],
      practical: [
        'You inherit a React app where every page load takes 6 seconds. What is your step-by-step performance audit process?',
        'A product manager asks you to add a feature that requires syncing state between two sibling components. Walk me through the options and trade-offs.',
        'You are implementing infinite scroll on a feed of 10,000 items. How do you prevent the DOM from growing unbounded?',
      ],
      coding: [
        'Implement a debounce function from scratch. It should delay invoking the callback until N ms after the last call.',
        'Write a custom React hook useLocalStorage(key, initialValue) that syncs state with localStorage.',
        'Implement a function that flattens a nested array to any depth without using Array.prototype.flat.',
        'Write an event emitter class with on, off, and emit methods.',
      ],
      scenario: [
        'Your CI pipeline reports that the Lighthouse performance score dropped from 92 to 61 after a recent deploy. Walk me through how you investigate.',
        'Users on slow 3G connections report your app is unusable. What strategies do you apply to improve perceived load time?',
      ],
    },
    backend: {
      conceptual: [
        'Explain how database indexing works under the hood for a B-tree index — when does it help and when does it hurt?',
        'What is the N+1 query problem and how do you detect it in a production Node.js + ORM stack?',
        'Walk me through what happens between a client sending an HTTP request and the response arriving — include TLS, TCP, and your server.',
        'Compare at-least-once vs exactly-once delivery in message queues. When do you need exactly-once and what does it cost you?',
      ],
      practical: [
        'You need to migrate a live Postgres table with 50M rows — adding a new non-nullable column. How do you do it with zero downtime?',
        'You are designing a rate limiter for a public API — 1000 requests per hour per user. Walk me through the implementation.',
        'Your Node.js service handles 500 req/s and memory is growing unbounded. Walk me through your investigation.',
      ],
      coding: [
        'Implement an Express middleware that rate-limits requests per IP using an in-memory sliding window.',
        'Write a function that retries a failed async operation with exponential backoff (max 3 retries).',
        'Implement a simple in-memory LRU cache class with get(key) and put(key, value) in O(1).',
      ],
      scenario: [
        'Your API\'s p99 latency spiked from 80ms to 4s after a deploy. Walk me through your incident response.',
        'A webhook consumer is processing messages in a queue but falling behind — the queue depth is growing. What do you do?',
      ],
    },
    fullstack: {
      conceptual: [
        'Explain the full request lifecycle when a user submits a login form in a Next.js app — from browser click to JWT being stored.',
        'What are the trade-offs between server-side rendering, static generation, and client-side rendering in Next.js?',
        'How does JWT authentication differ from session-based auth — when would you choose one over the other?',
      ],
      practical: [
        'You are building a real-time collaborative feature (like Google Docs live cursors). Walk me through your architecture choices.',
        'Your React frontend is making 12 separate API calls on a single page load. How do you reduce this to improve performance?',
        'A user reports they were logged out unexpectedly. Walk me through how you debug the JWT expiry/refresh flow.',
      ],
      coding: [
        'Implement a React useFetch hook with loading, error, and data states, plus request deduplication.',
        'Write a JWT sign + verify utility in Node.js using the jsonwebtoken package. Handle expiry gracefully.',
        'Implement optimistic UI for a "like" button — it updates immediately and rolls back if the API call fails.',
      ],
    },
    systemdesign: {
      design: [
        'Design a URL shortener like bit.ly. Cover the data model, API, and how you handle 100M shortened URLs.',
        'Design a notification system that delivers push, email, and SMS notifications. Handle 10M users with 1M notifications/day.',
        'Design Twitter\'s tweet feed. How do you generate and serve the home timeline at scale?',
        'Design a distributed job scheduler that runs tasks reliably at scheduled times across multiple machines.',
        'Design a rate limiter as a shared service used by multiple microservices.',
      ],
      scenario: [
        'Your read replicas are 30 seconds behind the primary during peak traffic. Walk me through the trade-offs and solutions.',
        'Your monolith is hitting the limits of a single Postgres instance. Walk me through the migration strategy to multiple databases.',
      ],
    },
    dsa: {
      coding: [
        'Given an array of integers, return indices of the two numbers that add up to a target. Solve in O(n). [LeetCode: Two Sum]',
        'Given a string, find the length of the longest substring without repeating characters. Solve in O(n). [LeetCode: Sliding Window]',
        'Given a sorted rotated array and a target, return the index of the target. Solve in O(log n). [LeetCode: Search in Rotated Sorted Array]',
        'Given the root of a binary tree, return the level-order traversal as a list of lists. [LeetCode: BFS]',
        'Given a 2D grid of 1s and 0s, count the number of islands using DFS or BFS. [LeetCode: Number of Islands]',
        'Implement a min-stack that supports push, pop, top, and getMin in O(1). [LeetCode: Min Stack]',
        'Find the kth largest element in an unsorted array in O(n log k). [LeetCode: Kth Largest]',
        'Given a list of coins and a target, find the minimum number of coins to make the target. [LeetCode: Coin Change, DP]',
      ],
      conceptual: [
        'Explain the difference between DFS and BFS — when is each the right choice?',
        'What is dynamic programming? Give an example of when memoization vs tabulation is preferred.',
        'How does a hash map achieve O(1) average lookup? What happens during a hash collision?',
      ],
    },
    hr: {
      behavioral: [
        'Tell me about a time you disagreed with your manager on a technical decision. What happened, and how did you handle it?',
        'Describe the most complex project you have worked on. What was your contribution and what did you learn?',
        'Tell me about a time you had to deliver something under an extremely tight deadline. What trade-offs did you make?',
        'Give me an example of when you proactively identified and fixed a problem before it became a bigger issue.',
        'Tell me about a time you received difficult feedback. How did you respond to it?',
        'Describe a situation where you had to work with a difficult teammate. What did you do?',
        'Tell me about a project that failed. What was your role, and what did you learn from it?',
        'Walk me through a time you had to learn a new technology quickly under pressure.',
      ],
    },
  };

  const roleKey = Object.keys(roleExamples).find(k => role.toLowerCase().includes(k)) || 'fullstack';
  const examples = roleExamples[roleKey]?.[type] || roleExamples[roleKey]?.conceptual || [];
  const exampleBlock = examples.length
    ? `\n## Real Examples of This Question Type (from actual interviews)\nUse these as inspiration for style and specificity — do NOT copy them verbatim:\n${examples.map(e => `- "${e}"`).join('\n')}\n`
    : '';

  const typeInstructions = {
    conceptual:
      `Ask a CONCEPTUAL question that tests genuine depth of understanding.
Topic: ${skill}
- Ask HOW, WHY, or WHEN — not "what is X"
- Must reveal whether the candidate understands the internal mechanics, not just the name
- Keep it to 1–2 focused sentences
${exampleBlock}`,

    practical:
      `Ask a PRACTICAL question grounded in a real-world engineering scenario.
Topic: ${skill}
- Frame it as a real situation: "You are building X..." or "A user reports Y..."
- It must require engineering judgment, not just reciting facts
- Keep it to 2–3 focused sentences
${exampleBlock}`,

    coding:
      `Ask a CODING question. Format the response in Markdown exactly as follows:

**Problem:** One clear sentence describing what to implement.

**Example:**
\`\`\`
Input: ...
Output: ...
\`\`\`

**Constraints:**
- Constraint 1 (e.g. 1 ≤ n ≤ 10⁵)
- Target time complexity (e.g. O(n) or O(n log n))

Topic: ${skill}
- Use a problem that is commonly asked in real interviews — similar to LeetCode easy/medium/hard depending on difficulty
- Scope must be solvable in 10–15 minutes
- Return ONLY the Markdown — no extra text, no preamble
${exampleBlock}`,

    design:
      `Ask a SYSTEM DESIGN question that requires the candidate to architect a real, well-known type of system.
Topic: ${skill}
- Use recognisable real-world systems as anchors (e.g. "Design a URL shortener", "Design a notification service")
- Specify a rough scale so the candidate knows the constraints
- Keep it to 1–2 sentences
${exampleBlock}`,

    scenario:
      `Present a real PRODUCTION SCENARIO and ask how the candidate would diagnose or resolve it.
Topic: ${skill}
- Use a specific, concrete failure or problem (latency spike, memory leak, queue backlog, outage)
- Ask "walk me through" — requiring a systematic, step-by-step answer
- Keep it to 2–3 sentences
${exampleBlock}`,

    behavioral:
      `Ask a BEHAVIORAL question using the STAR method (Situation, Task, Action, Result).
Topic: ${skill}
- Ask about a specific PAST experience — not a hypothetical
- Frame it as "Tell me about a time..." or "Describe a situation where..."
- Pick a real, commonly used behavioral question from top-company interviews
${exampleBlock}`,
  };

  const prompt =
`You are conducting a ${difficulty}-level interview for a ${config.label} position.

## Skills Covered in This Interview
${allSkills}

## This Question — Q${index + 1} of ${totalQuestions}
- Type: ${type.toUpperCase()}
- Focus area: ${skill}

${typeInstructions[type] || typeInstructions.conceptual}

## Mandatory Quality Rules
- The question MUST be one that is actually asked in real interviews at Google, Meta, Amazon, Microsoft, or top startups.
- NEVER ask "What is X?", "Define X", "List the types of X", or any trivia/definition question.
- Ask HOW, WHY, WALK ME THROUGH, DESIGN, or TELL ME ABOUT A TIME — questions that reveal thinking ability.
- Keep the question SHORT and SPECIFIC — 1 to 3 sentences maximum.
- Each question must cover a DIFFERENT aspect than the ones already asked.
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
