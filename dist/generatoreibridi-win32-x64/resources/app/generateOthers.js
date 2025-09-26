const fs = require('fs');

const raw = fs.readFileSync('./data/others-full.json');
const items = JSON.parse(raw);

const uniqueItems = Array.from(new Set(items.map(i => i.toLowerCase().trim()))).sort();

fs.writeFileSync('./data/others.json', JSON.stringify(uniqueItems, null, 2));
console.log(`🎉 File others.json generato con ${uniqueItems.length} voci`);