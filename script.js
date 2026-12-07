
// GEP1316 Ödev 6 - script.js
// Üç etkileşim: (1) karanlık/aydınlık mod, (2) form doğrulama, (3) D20 zar atma.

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
  // Açıklama: Seçilen temayı sayfaya uygular, butonun yazısını değiştirir
  // ve kullanıcının tema tercihini daha sonra kullanmak için kaydeder.

  button.addEventListener('click', function () {
    isDark = !isDark;
    applyTheme();
  });
  applyTheme();
}

// Açıklama: Butona bastığımda isDark değişkeni true veya false olarak değişir.
// Buna göre sayfanın dark modu açılır veya kapanır.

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
  form.setAttribute('novalidate', '');

  function checkName(value) {
    if (value === '') return 'Please type your name so I know who is writing.';
    return '';
  }
  // Açıklama: İsim alanının boş olup olmadığını kontrol eder.
  // Boşsa uyarı mesajı, doluysa boş metin döndürür.

  function checkEmail(value) {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (value === '') return 'Please enter your email address.';
    if (!pattern.test(value)) return 'This email looks incomplete. Use a format like name@example.com.';
    return '';
  }
  // Açıklama: E-posta adresinin boş olup olmadığını ve doğru formatta yazılıp yazılmadığını kontrol eder.
  // Regex kuralı sayesinde @ işareti ve nokta gibi gerekli karakterleri kontrol eder.

  function checkMessage(value) {
    if (value === '') return 'Please write a short message.';
    if (value.length < 10) return 'Your message is too short. Please write at least 10 characters.';
    return '';
  }
  // Açıklama: Mesaj alanının boş olup olmadığını ve en az 10 karakter içerip içermediğini kontrol eder.

  function checkConsent(checked) {
    if (!checked) return 'Please tick the box to confirm you read the privacy notice.';
    return '';
  }
  // Açıklama: Gizlilik bildirimi kutusunun işaretlenip işaretlenmediğini kontrol eder.
  // İşaretlenmemişse uyarı mesajı döndürür.

  const fields = [
    { input: nameInput, check: checkName },
    { input: emailInput, check: checkEmail },
    { input: messageInput, check: checkMessage },
    { input: consentInput, check: checkConsent, isCheckbox: true }
  ];

  function readValue(f) {
    return f.isCheckbox ? f.input.checked : f.input.value.trim();
  }
  // Açıklama: Alanın checkbox olup olmadığına bakarak değerini okur.
  // Checkbox için checked, diğer alanlar için yazılan metni alır.

  // Her alanın altına bir hata kutusu ekle
  fields.forEach(function (f) {
    f.box = document.createElement('small');
    f.box.className = 'field-error';
    (f.isCheckbox ? f.input.parentElement : f.input).insertAdjacentElement('afterend', f.box);
  });

  function showError(f, message) {
    f.box.textContent = message;
    f.input.classList.toggle('invalid', message !== '');
    f.input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
  }
  // Açıklama: Hata mesajını ilgili alanın altına yazar ve hatalı alanı belirgin hale getirir.
  // textContent kullandığı için girilen metin HTML kodu olarak çalışmaz.

  fields.forEach(function (f) {
    f.input.addEventListener(f.isCheckbox ? 'change' : 'input', function () {
      showError(f, f.check(readValue(f)));
      status.textContent = '';
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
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

// Açıklama: Form gönderildiğinde bütün alanları kontrol eder.
// Eksik veya hatalı bir bilgi varsa ilgili alanın altında uyarı gösterir.
// Her şey doğruysa veri hiçbir yere gönderilmez, sadece teşekkür mesajı gösterilir.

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
  document.getElementById('skills').after(box);

  let rollCount = 0;

  button.addEventListener('click', function () {
    const roll = Math.floor(Math.random() * 20) + 1;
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

// Açıklama: Zar butonuna her bastığımda 1 ile 20 arasında rastgele bir sayı gelir.
// Kaç kere zar attığımı da sayar ve gelen sayıya göre farklı bir mesaj gösterir.

// Açıklama: Sayfanın tamamen yüklenmesini bekler ve ardından
// tema değiştirme, form kontrolü ve zar atma fonksiyonlarını başlatır.
document.addEventListener('DOMContentLoaded', function () {
  initThemeToggle();
  initFormValidation();
  initDiceRoller();
});
