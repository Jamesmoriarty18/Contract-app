export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { freelancer, client, scope } = req.body;

    // Call the OpenAI API via standard fetch request (no heavy packages required)
    const openAiResponse = await fetch('https://openai.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a legal expert. Generate a simple freelance contract based on user details.' },
          { role: 'user', content: `Freelancer: ${freelancer}. Client: ${client}. Scope of work: ${scope}.` }
        ]
      })
    });

    const aiData = await openAiResponse.json();

    if (!openAiResponse.ok) {
      return res.status(500).json({ error: aiData.error?.message || 'AI generation failed' });
    }

    const finishedContract = aiData.choices[0].message.content;
    return res.status(200).json({ contract: finishedContract });

  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
