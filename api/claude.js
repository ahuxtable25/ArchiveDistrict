// Vercel serverless function — proxies requests to Anthropic API
// keeping the API key secret on the server side.
//
// Set ANTHROPIC_API_KEY in your Vercel project environment variables.

// The model is chosen here, not by the app, so a retired model can be
// replaced by changing this one line. Older copies of the app that still ask
// for claude-sonnet-4-5 (retired 30 Nov 2026) are covered too.
// Thinking is off so the whole of max_tokens goes on the listing text.
const MODEL = 'claude-haiku-5-5';
const THINKING = { type: 'disabled' };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set in environment variables' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':         'application/json',
        'x-api-key':            apiKey,
        'anthropic-version':    '2023-06-01',
      },
      body: JSON.stringify({ ...req.body, model: MODEL, thinking: THINKING }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(200).json(data);
  } catch (err) {
    console.error('Claude proxy error:', err);
    return res.status(500).json({ error: 'Failed to reach Anthropic API' });
  }
}
