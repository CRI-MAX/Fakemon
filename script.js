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
  previewImg.alt = '';
  downloadContainer.innerHTML = '';

  const startTime = Date.now();

  try {
    // 🧬 1. Genera ibrido
    const hybridRes = await fetch('/api/hybrid');
    const hybridData = await hybridRes.json();

    if (!hybridData || Object.values(hybridData).some(v => !v)) {
      throw new Error('Dati ibrido incompleti');
    }

    console.log('✅ Dati ibrido:', hybridData);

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

    if (!promptData?.pixarPrompt || typeof promptData.pixarPrompt !== 'string') {
      throw new Error('Prompt Pixar non valido');
    }

    console.log('🎯 Prompt Pixar:', promptData.pixarPrompt);

    // 🖼️ 3. Genera immagine
    const imageRes = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: promptData.pixarPrompt })
    });
    const imageData = await imageRes.json();

    const imageUrl = imageData?.imageUrl;
    if (!imageUrl || !imageUrl.startsWith('http')) {
      throw new Error('URL immagine non valido');
    }

    console.log('🖼️ URL immagine:', imageUrl);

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
    previewImg.src = imageUrl;
    previewImg.alt = hybridData.hybridName;

    // ⬇️ 5. Pulsante download
    const downloadBtn = document.createElement('button');
    downloadBtn.textContent = '⬇️ Scarica immagine';
    downloadBtn.className = 'download-btn';
    downloadBtn.onclick = () => {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `${hybridData.hybridName}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    downloadContainer.appendChild(downloadBtn);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ Generazione completata in ${duration}s`);
  } catch (err) {
    console.error('❌ Errore:', err);
    dnaLoader.style.display = 'none';
    resultDiv.innerHTML = `<p style="color:red;">Errore nella generazione: ${err.message}</p>`;
    previewImg.src = 'fallback.png'; // immagine di default se vuoi
    previewImg.alt = 'Errore';
  } finally {
    generateBtn.disabled = false;
  }
});