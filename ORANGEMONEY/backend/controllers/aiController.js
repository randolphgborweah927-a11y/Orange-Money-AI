const fetch = global.fetch || require('node-fetch');

async function chat(req, res, next) {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_API_KEY) return res.status(500).json({ error: 'OpenAI API key not configured' });

    const payload = {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are Orange Money AI Shield assistant for fraud operations in Liberia. Answer concisely and professionally.' },
        { role: 'user', content: message }
      ],
      max_tokens: 500
    };

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if (!resp.ok) {
      const txt = await resp.text();
      return res.status(502).json({ error: 'OpenAI error', detail: txt });
    }

    const data = await resp.json();
    const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
    res.json({ reply });
  } catch (err) {
    next(err);
  }
}

module.exports = { chat };
