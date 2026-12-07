// GEP1316 Ödev 6 - script.js
// Üç etkileşim: (1) karanlık/aydınlık mod, (2) form doğrulama, (3) D20 zar atma.
// NOT: "Açıklama:" satırlarını teslim etmeden önce kendi cümlelerinle yeniden yaz.

'use strict';

/* ---------- 1) Karanlık / aydınlık mod ---------- */
function initThemeToggle() {
  const header = document.querySelector('.site-header');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-toggle';
  header.appendChild(button);

  // Başlangıç teması: kayıtlı tercih varsa o, yoksa cihazın tercihi
  let isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') isDark = true;
    if (saved === 'light') isDark = false;
  } catch (e) { /* localStorage kapalıysa varsayılanı kullan */ }

  function applyTheme() {
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    button.textContent = isDark ? '☀ Light mode' : '☾ Dark mode';
    button.setAttribute('aria-pressed', String(isDark));
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
  }

  button.addEventListener('click', function () {
    isDark = !isDark;
    applyTheme();
  });
  applyTheme();
}
// Açıklama: (kendi cümlenle yaz) Düğmeye basınca isDark değişkeni tersine döner ve body'ye "dark" sınıfı eklenip kaldırılır.

/* ---------- 2) Form doğrulama ---------- */
function initFormValidation() {
  const form = document.querySelector('form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const consentInput = document.getElementById('consent');
  const status = document.createElement('p');
  status.id = 'form-status';
  status.setAttribute('role', 'alert');
  form.appendChild(status);
  form.setAttribute('novalidate', ''); // tarayıcının standart uyarısı yerine kendi mesajlarımız çıksın

  function checkName(value) {
    if (value === '') return 'Please type your name so I know who is writing.';
    return '';
  }
  function checkEmail(value) {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (value === '') return 'Please enter your email address.';
    if (!pattern.test(value)) return 'This email looks incomplete. Use a format like name@example.com.';
    return '';
  }
  function checkMessage(value) {
    if (value === '') return 'Please write a short message.';
    if (value.length < 10) return 'Your message is too short. Please write at least 10 characters.';
    return '';
  }

  function checkConsent(checked) {
    if (!checked) return 'Please tick the box to confirm you read the privacy notice.';
    return '';
  }

  const fields = [
    { input: nameInput, check: checkName },
    { input: emailInput, check: checkEmail },
    { input: messageInput, check: checkMessage },
    { input: consentInput, check: checkConsent, isCheckbox: true }
  ];

  function readValue(f) {
    return f.isCheckbox ? f.input.checked : f.input.value.trim();
  }

  // Her alanın altına bir hata kutusu ekle
  fields.forEach(function (f) {
    f.box = document.createElement('small');
    f.box.className = 'field-error';
    (f.isCheckbox ? f.input.parentElement : f.input).insertAdjacentElement('afterend', f.box);
  });

  function showError(f, message) {
    f.box.textContent = message; // textContent: girdi HTML olarak çalışmaz
    f.input.classList.toggle('invalid', message !== '');
    f.input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
  }

  fields.forEach(function (f) {
    f.input.addEventListener(f.isCheckbox ? 'change' : 'input', function () {
      showError(f, f.check(readValue(f)));
      status.textContent = '';
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault(); // veri hiçbir yere gönderilmez / kaydedilmez
    let allValid = true;
    let firstInvalid = null;

    fields.forEach(function (f) {
      const message = f.check(readValue(f));
      showError(f, message);
      if (message !== '') {
        allValid = false;
        if (firstInvalid === null) firstInvalid = f.input;
      }
    });

    if (!allValid) {
      status.textContent = 'Please fix the highlighted fields and try again.';
      status.className = 'status-error';
      firstInvalid.focus();
      return;
    }

    // Güvenli çıktı: isim textContent ile yazılır, innerHTML ile DEĞİL
    status.textContent = 'Thanks, ' + nameInput.value.trim() + '! This is a demo form, so nothing was sent or stored.';
    status.className = 'status-ok';
    form.reset();
  });
}
// Açıklama: (kendi cümlenle yaz) Form gönderilmeden önce üç alanı kontrol eder, hata varsa mesaj gösterir ve gönderimi durdurur.

/* ---------- 3) Kendi seçimim: D20 zar atma ---------- */
function initDiceRoller() {
  const box = document.createElement('section');
  box.id = 'dice-box';
  box.setAttribute('aria-labelledby', 'dice-title');

  const title = document.createElement('h2');
  title.id = 'dice-title';
  title.textContent = 'Roll for luck';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Roll a D20';
  const result = document.createElement('p');
  result.id = 'dice-result';
  result.setAttribute('aria-live', 'polite');
  result.textContent = 'Press the button to roll.';

  box.append(title, button, result);
  document.getElementById('skills').after(box); // "Player card" bölümünden hemen sonra

  let rollCount = 0;

  button.addEventListener('click', function () {
    const roll = Math.floor(Math.random() * 20) + 1; // 1-20 arası
    rollCount += 1;
    let note = '';
    if (roll === 20) {
      note = ' Critical hit!';
    } else if (roll === 1) {
      note = ' Critical fail... try again.';
    } else if (roll >= 15) {
      note = ' Nice roll!';
    }
    result.textContent = 'Roll #' + rollCount + ': ' + roll + '.' + note;
  });
}
// Açıklama: (kendi cümlenle yaz) Düğmeye her basışta 1-20 arası rastgele sayı üretir, sayıya göre mesaj yazar ve atış sayısını sayar.

document.addEventListener('DOMContentLoaded', function () {
  initThemeToggle();
  initFormValidation();
  initDiceRoller();
});
