// Seletores
const qrText = document.getElementById('qr-text');
const qrColor = document.getElementById('qr-color');
const colorCircle = document.getElementById('color-circle');
const qrSize = document.getElementById('qr-size');
const qrFormat = document.getElementById('qr-format');
const canvas = document.getElementById('qr-code');
const btnSalvar = document.getElementById('btn-salvar');
const btnGerar = document.getElementById('btn-gerar');
const qrError = document.getElementById('qr-error');
const qrContainer = document.getElementById('qr-container');
const presetButtons = document.querySelectorAll('.preset-color');

let lastQRData = null;
let selectedColor = qrColor.value;
let usePreset = false;

// Atualiza visual do círculo e cor selecionada ao usar seletor
qrColor.addEventListener('input', () => {
  selectedColor = qrColor.value;
  usePreset = false;
  colorCircle.style.backgroundColor = selectedColor;

  presetButtons.forEach(b => b.classList.remove('selected'));
  generateQR();
});

// Ao clicar em cor pré-definida
presetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    selectedColor = btn.getAttribute('data-color');
    qrColor.value = selectedColor;
    colorCircle.style.backgroundColor = selectedColor;
    usePreset = true;

    presetButtons.forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');

    generateQR();
  });
});

// Click e teclado no círculo de cor
colorCircle.addEventListener('click', () => qrColor.click());
colorCircle.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    qrColor.click();
  }
});

// Gera ao apertar Enter
qrText.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    generateQR();
  }
});

function isValidQRText(text) {
  return text.length > 0;
}

function generateQR() {
  const text = qrText.value.trim();
  const size = parseInt(qrSize.value);

  if (!isValidQRText(text)) {
    qrError.textContent = 'Digite um texto ou link para gerar o QR Code.';
    btnSalvar.disabled = true;
    lastQRData = null;
    clearQR();
    return;
  }

  qrError.textContent = '';
  qrContainer.classList.remove('animated');
  setTimeout(() => qrContainer.classList.add('animated'), 10);
  setTimeout(() => qrContainer.classList.remove('animated'), 600);

  QRCode.toCanvas(canvas, text, {
    width: size,
    margin: 2,
    color: {
      dark: selectedColor,
      light: '#ffffff'
    }
  }, error => {
    if (error) {
      qrError.textContent = 'Erro ao gerar QR Code.';
      btnSalvar.disabled = true;
      lastQRData = null;
    } else {
      btnSalvar.disabled = false;
      lastQRData = { text, size, color: selectedColor };
    }
  });
}

function clearQR() {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function saveQR() {
  if (!lastQRData) return;

  const format = qrFormat.value;

  if (format === 'svg') {
    QRCode.toString(lastQRData.text, {
      type: 'svg',
      color: {
        dark: lastQRData.color,
        light: '#ffffff'
      },
      width: lastQRData.size,
      margin: 2
    }, (err, svg) => {
      if (err) {
        qrError.textContent = 'Erro ao salvar SVG.';
        return;
      }
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'qrcode.svg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  } else {
    const link = document.createElement('a');
    link.download = 'qrcode.' + format;
    link.href = canvas.toDataURL('image/' + format);
    link.click();
  }
}

function abrirModal(tipo) {
  const modal = document.getElementById(`modal-${tipo}`);
  modal.style.display = 'block';
  setTimeout(() => {
    const closeBtn = modal.querySelector('.close-btn');
    if (closeBtn) closeBtn.focus();
  }, 100);
}

function fecharModal(tipo) {
  document.getElementById(`modal-${tipo}`).style.display = 'none';
}

window.onclick = function (event) {
  ['politica', 'termos'].forEach(tipo => {
    const modal = document.getElementById(`modal-${tipo}`);
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  });
};

btnSalvar.disabled = true;
clearQR();