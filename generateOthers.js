const fs = require('fs');
const path = require('path');

// Carica il file esteso
const raw = fs.readFileSync(path.join(__dirname, 'data', 'others-full.json'));
const items = JSON.parse(raw);

// Filtra, pulisce, deduplica e capitalizza
const cleaned = items
  .filter(i => typeof i === 'string' && i.trim() !== '')
  .map(i => i.trim().toLowerCase())
  .filter((v, i, arr) => arr.indexOf(v) === i)
  .sort()
  .map(name => ({
    name: name.charAt(0).toUpperCase() + name.slice(1)
  }));

// Salva su others.json
fs.writeFileSync(
  path.join(__dirname, 'data', 'others.json'),
  JSON.stringify(cleaned, null, 2)
);

console.log(`🎉 File others.json generato con ${cleaned.length} voci`);