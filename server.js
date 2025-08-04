const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Client } = require('@notionhq/client');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const notion = new Client({ auth: process.env.NOTION_TOKEN });
const databaseId = process.env.NOTION_DATABASE_ID;

app.post('/api/leads', async (req, res) => {
  const { name, phone, email, type, honeypot } = req.body;
  if (honeypot) return res.status(400).json({ error: 'Spam detected' });
  if (!name || !phone) return res.status(400).json({ error: 'Missing name or phone' });

  try {
    await notion.pages.create({
      parent: { database_id: databaseId },
      properties: {
        'Full Name': { title: [{ text: { content: name } }] },
        'Phone Number': { rich_text: [{ text: { content: phone } }] },
        'Email': email ? { email } : undefined,
        'type': { rich_text: [{ text: { content: type || '' } }] },
        'Date': { date: { start: new Date().toISOString() } }
      }
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('❌ Notion error:', error.body || error.message);
    res.status(500).json({ error: 'Failed to save lead to Notion' });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`✅ Server running on port ${process.env.PORT}`);
});
