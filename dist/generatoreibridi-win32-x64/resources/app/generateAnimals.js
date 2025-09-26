const fs = require('fs');

// Carica il file esteso
const raw = fs.readFileSync('./data/animals-full.json');
const animals = JSON.parse(raw);

// Rimuove duplicati e ordina
const uniqueAnimals = Array.from(new Set(animals.map(a => a.toLowerCase().trim()))).sort();

// Salva su animals.json
fs.writeFileSync('./data/animals.json', JSON.stringify(uniqueAnimals, null, 2));
console.log(`🎉 File animals.json generato con ${uniqueAnimals.length} voci`);