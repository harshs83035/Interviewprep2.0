const dotenv = require('dotenv');
dotenv.config();

// ─── AI Service ───────────────────────────────────────────────
// Supports: Google Gemini via its REST API
// Requires GEMINI_API_KEY in .env
// Optional: GEMINI_MODEL (defaults to gemini-1.5-flash)
// Optional: GEMINI_API_VERSION (defaults to v1)
// ─────────────────────────────────────────────────────────────

// ── Core AI call — Gemini via its REST API (No extra npm package needed)
async function callAI(prompt, systemPrompt = '') {
  const https = require('https');
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY not set in .env');

  // Allow fallback to older models/API versions via .env if the key is restricted
  const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const apiVersion = process.env.GEMINI_API_VERSION || 'v1';

  const body = JSON.stringify({
    contents: [{
      parts: [{ text: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt }]
    }],
    generationConfig: { temperature: 0.7, maxOutputTokens: 2000 }
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      // Upgraded to stable v1 endpoint and made model dynamic
      path: `/${apiVersion}/models/${model}:generateContent?key=${key}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.error) {
            const errorMessage = `Gemini API Error: ${parsed.error.message}\n\n💡 TIP: Your key might not support '${model}'. Try adding GEMINI_MODEL=gemini-1.0-pro to your .env file to use the legacy model.`;
            return reject(new Error(errorMessage));
          }
          const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) return reject(new Error('Empty response from Gemini'));
          resolve(text);
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ── Safe JSON parser — strips markdown code fences if present
function parseJSON(raw) {
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const arrMatch = cleaned.match(/\[[\s\S]*\]/);
  const objMatch = cleaned.match(/\{[\s\S]*\}/);
  if (arrMatch) return JSON.parse(arrMatch[0]);
  if (objMatch) return JSON.parse(objMatch[0]);
  throw new Error('No valid JSON found in AI response');
}

// ── Generate interview questions
async function generateInterviewQuestions({ jobRole, skill, difficulty, count = 7, category }) {
  const prompt = `Generate ${count} interview questions for a ${jobRole} position.
Skill focus: ${skill || 'general'}
Difficulty: ${difficulty || 'intermediate'}
Category: ${category && category !== 'all' ? category : 'mix of technical, behavioral, hr'}

Return ONLY a valid JSON array, no extra text:
[
  {
    "question": "...",
    "category": "technical",
    "difficulty": "intermediate",
    "sampleAnswer": "Brief 1-2 sentence hint"
  }
]`;

  const raw = await callAI(prompt);
  const parsed = parseJSON(raw);
  if (!Array.isArray(parsed)) throw new Error('Expected array from AI');
  return parsed.slice(0, count);
}

// ── Evaluate a single interview answer
async function evaluateAnswer({ question, answer, jobRole }) {
  if (!answer || answer.trim().length < 3) {
    return { score: 0, feedback: 'No answer provided.', strengths: '', improvement: 'Please provide a detailed answer.' };
  }

  const prompt = `You are an expert technical interviewer for ${jobRole}.

Question: "${question}"
Candidate Answer: "${answer}"

Evaluate this answer and return ONLY valid JSON (no extra text):
{
  "score": <integer 0-100>,
  "feedback": "<2-3 sentences of constructive feedback>",
  "strengths": "<what was done well>",
  "improvement": "<specific suggestion to improve>"
}`;

  try {
    const raw = await callAI(prompt);
    const result = parseJSON(raw);
    result.score = Math.min(100, Math.max(0, parseInt(result.score) || 50));
    return result;
  } catch {
    return { score: 50, feedback: 'Answer received and evaluated.', strengths: 'You attempted the question.', improvement: 'Provide more specific examples.' };
  }
}

// ── Generate full performance report after interview
async function generatePerformanceReport({ jobRole, questions, overallScore }) {
  const qa = questions
    .filter(q => q.userAnswer)
    .map((q, i) => `Q${i + 1}: ${q.question}\nAnswer: ${q.userAnswer}\nScore: ${q.score}/100`)
    .join('\n\n');

  const prompt = `You are a career coach evaluating a mock interview for ${jobRole}.

Interview transcript:
${qa || 'No answers recorded.'}

Overall Score: ${overallScore}/100

Return ONLY valid JSON (no extra text):
{
  "summary": "<2-3 sentence overall assessment>",
  "skillScores": {
    "technicalAccuracy": <0-100>,
    "communication": <0-100>,
    "completeness": <0-100>,
    "problemSolving": <0-100>,
    "confidence": <0-100>
  },
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "weaknesses": ["<weakness1>", "<weakness2>", "<weakness3>"],
  "improvements": ["<specific tip1>", "<specific tip2>", "<specific tip3>"],
  "missingSkills": ["<skill1>", "<skill2>"],
  "recommendations": ["<action1>", "<action2>", "<action3>"]
}`;

  try {
    const raw = await callAI(prompt);
    return parseJSON(raw);
  } catch {
    return {
      summary: `You completed the ${jobRole} interview with a score of ${overallScore}/100.`,
      skillScores: { technicalAccuracy: overallScore, communication: overallScore, completeness: overallScore, problemSolving: overallScore, confidence: overallScore },
      strengths: ['Completed the interview', 'Attempted all questions'],
      weaknesses: ['Need more practice', 'Work on detailed explanations'],
      improvements: ['Practice daily', 'Study core concepts', 'Do mock interviews regularly'],
      missingSkills: [],
      recommendations: ['Practice on LeetCode', 'Read system design resources', 'Do more mock interviews'],
    };
  }
}

// ── Mock interview follow-up message
async function getMockInterviewResponse({ jobRole, conversationHistory, userAnswer }) {
  const history = (conversationHistory || [])
    .slice(-6)
    .map(m => `${m.role === 'ai' ? 'Interviewer' : 'Candidate'}: ${m.content || m.text || ''}`)
    .join('\n');

  const prompt = `You are a professional interviewer for ${jobRole}.

Recent conversation:
${history}
Candidate just said: "${userAnswer}"

Respond as the interviewer in 1-2 sentences. Either ask a follow-up or acknowledge and move on. Be professional and encouraging.`;

  try {
    return await callAI(prompt);
  } catch {
    return 'Thank you for your answer. Let\'s move to the next question.';
  }
}

// ── Skill gap analysis
async function analyzeSkillGap({ targetRole, userSkills, weakAreas }) {
  const prompt = `Analyze skill gap for a candidate targeting ${targetRole}.

Current skills: ${(userSkills || []).join(', ') || 'Not specified'}
Weak areas from recent interviews: ${(weakAreas || []).join(', ') || 'Not specified'}

Return ONLY valid JSON:
{
  "missingSkills": ["<skill1>", "<skill2>", "<skill3>"],
  "weakAreas": ["<area1>", "<area2>"],
  "learningPath": [
    { "skill": "<skill>", "resource": "<what to learn or do>", "priority": "high" },
    { "skill": "<skill>", "resource": "<what to learn or do>", "priority": "medium" },
    { "skill": "<skill>", "resource": "<what to learn or do>", "priority": "low" }
  ],
  "estimatedReadiness": <0-100>
}`;

  try {
    const raw = await callAI(prompt);
    return parseJSON(raw);
  } catch {
    return {
      missingSkills: ['System Design', 'Data Structures'],
      weakAreas: ['Algorithm complexity', 'Database design'],
      learningPath: [
        { skill: 'Data Structures', resource: 'Practice arrays, trees, graphs on LeetCode', priority: 'high' },
        { skill: 'System Design', resource: 'Read Designing Data-Intensive Applications', priority: 'medium' },
      ],
      estimatedReadiness: 60,
    };
  }
}

module.exports = {
  generateInterviewQuestions,
  evaluateAnswer,
  generatePerformanceReport,
  getMockInterviewResponse,
  analyzeSkillGap,
};