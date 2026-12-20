// סקריפטים משותפים לכל דפי האתר: טופס השארת פרטים, הודעת פרטיות ומדידת פניות

// ---- טופס השארת פרטים: נשלח למייל דרך Web3Forms ----
(function () {
  var ACCESS_KEY = '84c3fb61-47a1-47d2-bf03-5a18c6ae955e';
  var form = document.getElementById('lead-form');
  if (!form) return;
  var msg = document.getElementById('lead-msg');
  var btn = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var email = form.email.value.trim();
    msg.className = 'lead-form__msg';
    if (!name) { msg.textContent = 'נא למלא שם.'; msg.classList.add('is-error'); form.name.focus(); return; }
    if (phone.replace(/\D/g, '').length < 9) { msg.textContent = 'נא למלא מספר טלפון תקין.'; msg.classList.add('is-error'); form.phone.focus(); return; }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = 'כתובת המייל לא נראית תקינה.'; msg.classList.add('is-error'); form.email.focus(); return; }
    btn.disabled = true; btn.textContent = 'שולח...'; msg.textContent = '';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: 'פנייה חדשה מהאתר: ' + name + (form.dataset.topic ? ' (' + form.dataset.topic + ')' : ''),
        from_name: 'אתר ספיר דמארי',
        'שם': name, 'טלפון': phone, 'מייל': email || 'לא צוין',
        'עמוד': document.title,
        botcheck: form.botcheck.checked
      })
    }).then(function (r) { return r.json(); }).then(function (data) {
      if (!data.success) throw new Error(data.message);
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'generate_lead' });
      form.hidden = true;
      document.getElementById('lead-thanks').hidden = false;
    }).catch(function () {
      btn.disabled = false; btn.textContent = 'חזרו אליי';
      msg.textContent = 'משהו השתבש בשליחה. אפשר להתקשר ישירות: 054-6548696';
      msg.classList.add('is-error');
    });
  });
})();

// ---- הודעת פרטיות: מוצגת עד שלוחצים "הבנתי" ----
(function () {
  var bar = document.getElementById('consent');
  if (!bar) return;
  var seen = false;
  try { seen = localStorage.getItem('consent_seen') === '1'; } catch (e) {}
  if (seen) return;
  bar.hidden = false;
  document.body.classList.add('has-consent');
  function fit() { document.documentElement.style.setProperty('--consent-h', bar.offsetHeight + 'px'); }
  fit(); window.addEventListener('resize', fit);
  document.getElementById('consent-ok').addEventListener('click', function () {
    try { localStorage.setItem('consent_seen', '1'); } catch (e) {}
    bar.hidden = true;
    document.body.classList.remove('has-consent');
  });
})();

// ---- מדידת פניות: שולח אירועים ל-Google Tag Manager ----
window.dataLayer = window.dataLayer || [];
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a');
  if (!a) return;
  var href = a.getAttribute('href') || '';
  var ev = null;
  if (href.indexOf('wa.me') !== -1) ev = 'whatsapp_click';
  else if (href.indexOf('tel:') === 0) ev = 'phone_click';
  else if (a.classList.contains('js-to-form')) ev = 'form_cta_click';
  else if (href.indexOf('share.google') !== -1) ev = 'google_reviews_click';
  if (ev) window.dataLayer.push({ event: ev, link_location: (a.closest('section, header, footer') || {}).className || 'floating' });
});
