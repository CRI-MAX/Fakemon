const express = require('express');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

// 🔧 Utility
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function fuseNames(a, b) {
  const cutA = a.slice(0, Math.floor(a.length / 2));
  const cutB = b.slice(Math.floor(b.length / 2));
  return (cutA + cutB).toLowerCase();
}

function generateDescription(animal, other) {
  return `Un ${animal} con caratteristiche di ${other}, come texture, colori o funzioni ispirate a ${other}.`;
}

function generatePixarPrompt(base, mix, hybridName) {
  return `A Pixar-style animated character that combines a ${base} and a ${mix}, named "${hybridName}". The creature has expressive eyes, soft textures, and a whimsical design. Rendered in bright colors, cinematic lighting, and full-body pose.`;
}

// 🧬 Generazione ibrido
app.get('/api/hybrid', (req, res) => {
  try {
    const animals = JSON.parse(fs.readFileSync('./data/animals.json'));
    const others = JSON.parse(fs.readFileSync('./data/others.json'));

    const animal = pickRandom(animals);
    const other = pickRandom(others);
    const hybridName = fuseNames(animal, other);
    const description = generateDescription(animal, other);
    const prompt = `A ${animal} mixed with ${other}, surreal hybrid creature`;

    res.json({ base: animal, mix: other, hybridName, description, prompt });
  } catch (err) {
    console.error('❌ Errore lettura file:', err.message);
    res.status(500).json({ error: 'Errore lettura dati' });
  }
});

// 🎬 Generazione prompt Pixar
app.post('/api/pixar-prompt', (req, res) => {
  const { base, mix, hybridName } = req.body;
  if (!base || !mix || !hybridName) {
    return res.status(400).json({ error: 'Dati incompleti per generare il prompt Pixar.' });
  }

  const pixarPrompt = generatePixarPrompt(base, mix, hybridName);
  res.json({ pixarPrompt });
});

// 🖼️ Generazione immagine via Replicate
app.post('/api/generate-image', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt non valido.' });
  }

  console.log('📩 Prompt ricevuto:', prompt);

  try {
    const response = await axios.post(
      'https://api.replicate.com/v1/predictions',
      {
        version: 'e2e3b6c8e3e3d4b2b8b8d8b8d8b8d8b8b8d8b8b8b8b8b8b8b8b8b8b8b8', // ← Sostituisci con il vero version ID del modello Pixar
        input: { prompt }
      },
      {
        headers: {
          Authorization: `Token r8_XvJGDJZYjqdxoCbEylD1BN85dhAabFf39jmbJ`,
          'Content-Type': 'application/json'
        }
      }
    );

    const predictionUrl = response.data.urls.get;
    let imageUrl = null;

    for (let i = 0; i < 20; i++) {
      const poll = await axios.get(predictionUrl, {
        headers: { Authorization: `Token r8_XvJGDJZYjqdxoCbEylD1BN85dhAabFf39jmbJ` }
      });

      if (poll.data.status === 'succeeded') {
        imageUrl = poll.data.output;
        break;
      }

      await new Promise(r => setTimeout(r, 1000));
    }

    if (imageUrl) {
      console.log('✅ Immagine generata:', imageUrl);
      res.json({ imageUrl });
    } else {
      console.warn('⚠️ Timeout nella generazione immagine.');
      res.status(500).json({ error: 'Timeout generazione immagine' });
    }
  } catch (err) {
    console.error('❌ Errore Replicate:', err.response?.data || err.message);

    // Fallback opzionale per test locale
    // res.json({ imageUrl: 'https://placekitten.com/400/400' });

    res.status(500).json({ error: 'Errore generazione immagine' });
  }
});

// 🚀 Avvio server
module.exports = app;