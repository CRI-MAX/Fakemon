function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function fuseNames(a, b) {
  const cutA = a.slice(0, Math.floor(a.length / 2));
  const cutB = b.slice(Math.floor(b.length / 2));
  return (cutA + cutB).toLowerCase();
}

function generateDescription(base, mix) {
  return `Un ${base} con caratteristiche di ${mix}, come texture, colori o funzioni ispirate a ${mix}.`;
}

function generatePixarPrompt(base, mix, hybridName) {
  return `A Pixar-style animated character that combines a ${base} and a ${mix}, named "${hybridName}". The creature has expressive eyes, soft textures, and a whimsical design. Rendered in bright colors, cinematic lighting, and full-body pose.`;
}

function generateFakemon(animal, other) {
  const hybridName = fuseNames(animal.name, other.name);
  const description = generateDescription(animal.name, other.name);
  const prompt = `A ${animal.name} mixed with ${other.name}, surreal hybrid creature`;

  return {
    base: animal.name,
    mix: other.name,
    hybridName,
    description,
    prompt,
    emoji: animal.emoji || "✨",
    image: animal.image || null,
    type: animal.type || "ibrido"
  };
}

module.exports = {
  pickRandom,
  fuseNames,
  generateDescription,
  generatePixarPrompt,
  generateFakemon
};