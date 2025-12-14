const MatchService = require('../services/match.service');
const AIExtractService = require('../services/ai-extract.service');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
require('dotenv').config(); 

exports.matchProduct = async (req, res) => {
  try {
    const input = req.body;
    const result = await MatchService.runMatch(input);
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.extractInfo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const extracted = await AIExtractService.extractFromFile(req.file.path);
    return res.json({ extracted });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Extraction failed' });
  }
};

exports.aiResponse = async (req, res) => {
  try {
    const prompt = req.body.prompt;

    console.log("prompt: ", req.body)

    console.log("process.env.OPENAI_API_KEY: ", process.env.OPENAI_API_KEY)

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-5-nano',
        input: prompt
      })
    });

    const data = await response.json();
    console.log("data.output[1]: ", data.output[1].content[0].text )
    res.json({ explanation: data.output[1].content[0].text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'AI call failed' });
  }
};
