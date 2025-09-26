const generateBtn = document.getElementById('generateBtn');
const resultDiv = document.getElementById('result');
const previewImg = document.getElementById('preview');
const downloadContainer = document.getElementById('downloadContainer');
const dnaLoader = document.getElementById('dnaLoader');

generateBtn.addEventListener('click', async () => {
  generateBtn.disabled = true;
  dnaLoader.style.display = 'block';
  resultDiv.innerHTML = '';
  previewImg.src = '';
  downloadContainer.innerHTML = '';

  try {
    // 🧬 1. Genera ibrido
    const hybridRes = await fetch('/api/hybrid');
    const hybridData = await hybridRes.json();

    if (
      !hybridData?.base ||
      !hybridData?.mix ||
      !hybridData?.hybridName ||
      !hybridData?.description ||
      !hybridData?.prompt ||
      !hybridData?.type ||
      !hybridData?.emoji
    ) {
      throw new Error('Dati ibrido incompleti');
    }

    // 🎬 2. Genera prompt Pixar
    const promptRes = await fetch('/api/pixar-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base: hybridData.base,
        mix: hybridData.mix,
        hybridName: hybridData.hybridName
      })
    });
    const promptData = await promptRes.json();

    if (!promptData?.pixarPrompt) {
      throw new Error('Prompt Pixar non valido');
    }

    // 🖼️ 3. Genera immagine
    const imageRes = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: promptData.pixarPrompt })
    });
    const imageData = await imageRes.json();

    if (!imageData?.imageUrl) {
      throw new Error('URL immagine non valido');
    }

    // 🎉 4. Visualizza risultato
    dnaLoader.style.display = 'none';
    resultDiv.innerHTML = `
      <h2>✨ ${hybridData.hybridName}</h2>
      <p><strong>Base:</strong> ${hybridData.base}</p>
      <p><strong>Mix:</strong> ${hybridData.mix} ${hybridData.emoji}</p>
      <p><strong>Categoria:</strong> ${hybridData.type}</p>
      <p><strong>Descrizione:</strong> ${hybridData.description}</p>
      <p><strong>Prompt immagine:</strong><br><em>${promptData.pixarPrompt}</em></p>
    `;
    previewImg.src = imageData.imageUrl;
    previewImg.alt = hybridData.hybridName;

    // ⬇️ 5. Pulsante download
    const downloadBtn = document.createElement('button');
    downloadBtn.textContent = '⬇️ Scarica immagine';
    downloadBtn.onclick = () => {
      const link = document.createElement('a');
      link.href = imageData.imageUrl;
      link.download = `${hybridData.hybridName}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    downloadContainer.appendChild(downloadBtn);
  } catch (err) {
    console.error('❌ Errore:', err);
    dnaLoader.style.display = 'none';
    resultDiv.innerHTML = `<p style="color:red;">Errore nella generazione: ${err.message}</p>`;
  } finally {
    generateBtn.disabled = false;
  }
});