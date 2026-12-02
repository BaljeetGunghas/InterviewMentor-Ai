const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' });

const generateQuestion = async (role, difficulty, previousQuestions = []) => {
  const prompt = `You are a technical interviewer for a ${role} position.
Difficulty: ${difficulty}.
Ask ONE interview question that hasn't been asked yet.
Previous questions: ${previousQuestions.join(' | ')}
Return only the question text, nothing else.`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

const evaluateAnswer = async (question, answer, role) => {
  const prompt = `You are evaluating an interview answer for a ${role} role.
Question: "${question}"
Candidate's answer: "${answer}"

Evaluate and return ONLY valid JSON (no markdown, no backticks):
{
  "score": number between 0 and 100,
  "feedback": "one sentence summary",
  "strengths": ["point 1", "point 2"],
  "missing": ["point 1", "point 2"],
  "example": "brief example of a good answer"
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  return JSON.parse(text);
};

const summarizeSession = async (questions, role) => {
  const allQA = questions.map(q => ({ q: q.questionText, a: q.answerText, score: q.score }));
  const prompt = `Summarize this interview performance for a ${role} role.
All Q&A: ${JSON.stringify(allQA)}
Return ONLY valid JSON (no markdown, no backticks):
{ "overallGrade": "A|B|C|D", "strongTopics": ["topic1"], "weakTopics": ["topic1"], "advice": "one paragraph advice" }`;

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text().trim());
};

module.exports = { generateQuestion, evaluateAnswer, summarizeSession };
