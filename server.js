const express = require('express');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const {
  pickRandom,
  generateFakemon,
  generatePixarPrompt
} = require('./fakemon');

const app = express();
const PORT = 3000;

// Serve file statici da /public
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// 🧬 Generazione ibrido
app.get('/api/hybrid', (req, res) => {
  try {
    const animalsRaw = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'animals.json')));
    const othersRaw = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'others.json')));

    const animal = pickRandom(animalsRaw);
    const other = pickRandom(othersRaw);

    if (!animal?.name || !other?.name) {
      throw new Error('Formato dati non valido');
    }

    const fakemon = generateFakemon(animal, other);
    res.json(fakemon);
  } catch (err) {
    console.error('❌ Errore API /api/hybrid:', err.message);
    res.status(500).json({ error: 'Errore lettura dati o formato non valido' });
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
        version: 'INSERISCI_IL_TUO_VERSION_ID', // ← Inserisci qui il Version ID reale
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

      console.log(`⏳ Stato: ${poll.data.status}`);

      if (poll.data.status === 'succeeded') {
        const output = poll.data.output;
        imageUrl = Array.isArray(output) ? output[0] : output;
        break;
      }

      if (poll.data.status === 'failed') {
        console.warn('❌ Generazione fallita.');
        return res.status(500).json({ error: 'Generazione fallita' });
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
    res.status(500).json({ error: 'Errore generazione immagine' });
  }
});

// 🏠 Fallback per route principale
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 🚀 Avvia il server
app.listen(PORT, () => {
  console.log(`✅ Server avviato su http://localhost:${PORT}`);
});