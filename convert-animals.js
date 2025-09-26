const fs = require('fs');
const path = require('path');

// Carica il file grezzo
const raw = require('./data/animals-raw.json'); // ← rinomina il tuo file grezzo così

// Funzione per estrarre nome pulito
function cleanName(text) {
  return text.split(':')[0].trim();
}

// Funzione per dedurre tipo base (molto semplificata)
function guessType(name) {
  const lower = name.toLowerCase();
  if (lower.includes('penguin')) return 'uccello';
  if (lower.includes('buffalo') || lower.includes('addax')) return 'mammifero';
  if (lower.includes('aardvark') || lower.includes('aardwolf')) return 'notturno';
  return 'ibrido';
}

// Conversione
const converted = raw.map(entry => ({
  name: cleanName(entry.animal),
  emoji: '✨',
  type: guessType(entry.animal),
  image: entry.image || null
}));

// Salvataggio
fs.writeFileSync(
  path.join(__dirname, 'data', 'animals.json'),
  JSON.stringify(converted, null, 2)
);

console.log(`✅ animals.json generato con ${converted.length} voci`);