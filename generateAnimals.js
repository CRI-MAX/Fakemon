const fs = require('fs');
const path = require('path');

// Carica il file esteso
const raw = fs.readFileSync(path.join(__dirname, 'data', 'animals-full.json'));
const animals = JSON.parse(raw);

// Filtra, pulisce e capitalizza
const cleaned = animals
  .filter(a => typeof a === 'string' && a.trim() !== '')
  .map(a => a.trim().toLowerCase())
  .filter((v, i, arr) => arr.indexOf(v) === i) // deduplica
  .sort()
  .map(name => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    type: "ibrido",
    emoji: "✨",
    image: null
  }));

// Salva su animals.json
fs.writeFileSync(
  path.join(__dirname, 'data', 'animals.json'),
  JSON.stringify(cleaned, null, 2)
);

console.log(`🎉 File animals.json generato con ${cleaned.length} voci`);