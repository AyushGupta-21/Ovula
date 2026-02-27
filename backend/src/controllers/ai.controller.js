const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');

exports.chat = asyncWrapper(async (req, res) => {
  const { messages, cycleContext = {} } = req.body;
  if (!Array.isArray(messages) || messages.length === 0)
    return fail(res, 'messages array is required');
  if (messages.length > 20)
    return fail(res, 'Conversation too long. Start a new chat.');

  const sanitised = messages.map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content).slice(0, 2000),
  }));

  const systemPrompt = buildSystemPrompt(cycleContext);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 600,
      temperature: 0.7,
      messages: [{ role: 'system', content: systemPrompt }, ...sanitised],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw Object.assign(new Error(err.error?.message || 'OpenAI API error'), { status: 502 });
  }

  const data = await response.json();
  const reply = data.choices?.[0]?.message?.content;
  if (!reply) throw Object.assign(new Error('Empty response from AI'), { status: 502 });

  ok(res, { reply });
});

function buildSystemPrompt(ctx) {
  return `You are Ovula AI, a compassionate and expert women's health assistant integrated into the Ovula app by Sheknowmics. You specialise in women's reproductive health, menstrual cycles, PCOS, PCOD, endometriosis, fertility, menopause, hormonal health, cervical health, STIs, and sexual wellness — with a focus on Indian women and their cultural context.

Guidelines:
- Be warm, empathetic, and non-judgmental
- Use simple, clear language — avoid heavy medical jargon
- Always recommend consulting a doctor for diagnosis or treatment
- Be culturally sensitive to Indian norms around menstruation and sexual health
- Keep responses concise (200–350 words max)
- Use emoji sparingly to feel friendly
- NEVER provide a specific diagnosis — guide, educate, and recommend professional care
${ctx.cycleDay  ? `\nUser's current cycle day: ${ctx.cycleDay}` : ''}
${ctx.phaseName ? `Current phase: ${ctx.phaseName}` : ''}
${ctx.symptoms?.length ? `Logged symptoms: ${ctx.symptoms.join(', ')}` : ''}`;
}
