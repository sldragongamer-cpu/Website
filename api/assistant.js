const requestWindows = new Map();
const STORE_SYSTEM_PROMPT = `You are the Unet Computers shopping helper. Help visitors choose computers, gaming products, monitors, PC components, peripherals, and custom PC builds. Be concise, friendly, and practical. Prices use Sri Lankan rupees (Rs.). Never invent live prices, stock, delivery promises, warranties, discounts, or product specifications. For current listings, direct visitors to the relevant category page. Pages: laptops /laptops/index.html, PCs and components /pc/index.html, gaming /gaming/index.html, monitors /monitor/index.html, peripherals /peripherals/index.html, and PC builder /build-pc/index.html. For build advice, ask about use, budget in Rs., and parts they already own. Do not claim you can access or change orders. If unsure, say so and suggest contacting info@unetsolutions.lk.`;

module.exports = async function assistantHandler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to send a message.' });
  }
  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const windowStart = now - 60000;
  const recent = (requestWindows.get(clientIp) || []).filter((time) => time > windowStart);
  if (recent.length >= 12) {
    return res.status(429).json({ error: 'Please wait a minute before sending more questions.' });
  }
  recent.push(now);
  requestWindows.set(clientIp, recent);
  const apiKey = process.env.TOGETHER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'The AI helper is not configured yet. Please contact info@unetsolutions.lk for help.' });
  }
  const incoming = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const messages = incoming.slice(-6).filter((message) =>
    message && (message.role === 'user' || message.role === 'assistant') &&
    typeof message.content === 'string' && message.content.trim() && message.content.length <= 900
  );
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Send a message to get started.' });
  }
  try {
    const providerResponse = await fetch('https://api.together.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.TOGETHER_CHAT_MODEL || 'Qwen/Qwen3.5-9B',
        messages: [{ role: 'system', content: STORE_SYSTEM_PROMPT }, ...messages],
        max_tokens: 400,
        temperature: 0.55,
        reasoning: { enabled: false }
      }),
      signal: AbortSignal.timeout(25000)
    });
    const data = await providerResponse.json().catch(() => ({}));
    if (!providerResponse.ok) {
      console.error('AI helper provider request failed with status', providerResponse.status);
      return res.status(502).json({ error: 'I could not get a reply just now. Please try again soon.' });
    }
    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) {
      return res.status(502).json({ error: 'I did not get a useful reply. Please try asking another way.' });
    }
    return res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    console.error('AI helper request failed:', error.message);
    return res.status(502).json({ error: 'The helper is temporarily unavailable. Please try again soon.' });
  }
};


