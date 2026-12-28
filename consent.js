/* AOK : bandeau de consentement aux cookies
   Google Analytics 4 et le pixel Meta ne se chargent qu'après un accord explicite.
   Sans accord, aucune requête vers Google ou Meta n'est envoyée.

   POUR ACTIVER : remplacez les deux identifiants ci-dessous, puis publiez ce fichier
   à côté des pages du site. Tant qu'un identifiant est un exemple, rien ne se charge. */
(function () {
  'use strict';

  var CONFIG = {
    ga4: 'G-XXXXXXXXXX',        /* Google Analytics : ID de mesure, du type G-AB12CD34EF */
    meta: '0000000000000000'    /* Meta : ID du pixel, 15 ou 16 chiffres (Events Manager) */
  };

  var KEY = 'aok-consent';
  var SIX_MONTHS = 1000 * 60 * 60 * 24 * 30 * 6;
  var memory = null;
  var loaded = { ga: false, fb: false };
  var root = null;

  function live(id, kind) {
    if (!id || /X{4,}/i.test(id) || /^0+$/.test(id)) return false;
    return kind === 'ga' ? /^G-[A-Z0-9]{6,12}$/.test(id) : /^\d{10,20}$/.test(id);
  }

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (v && v.v === 1 && typeof v.t === 'number' && Date.now() - v.t < SIX_MONTHS) return v;
    } catch (e) {}
    return memory && Date.now() - memory.t < SIX_MONTHS ? memory : null;
  }

  function save(a, m) {
    var v = { v: 1, t: Date.now(), a: !!a, m: !!m };
    memory = v;
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
    return v;
  }

  function purge(kind) {
    var re = kind === 'ga' ? /^(_ga|_gid|_gat|_gcl)/ : /^(_fbp|_fbc)/;
    var host = location.hostname, parts = host.split('.'), domains = [host, '.' + host], i;
    for (i = 1; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!re.test(n)) return;
      var gone = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = gone;
      domains.forEach(function (d) { document.cookie = gone + '; domain=' + d; });
    });
  }

  function loadGA() {
    if (loaded.ga) return;
    loaded.ga = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.ga4);
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.ga4, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 33696000 });
  }

  function loadMeta() {
    if (loaded.fb) return;
    loaded.fb = true;
    /* code standard du pixel Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* aucune donnée du formulaire ne part vers Meta : appariement automatique désactivé */
    window.fbq('set', 'autoConfig', false, CONFIG.meta);
    window.fbq('init', CONFIG.meta);
    window.fbq('track', 'PageView');
  }

  function apply(v) {
    if ((loaded.ga && !v.a) || (loaded.fb && !v.m)) {
      if (!v.a) purge('ga');
      if (!v.m) purge('fb');
      location.reload();
      return;
    }
    if (v.a && live(CONFIG.ga4, 'ga')) loadGA();
    if (v.m && live(CONFIG.meta, 'fb')) loadMeta();
    if (!v.a) purge('ga');
    if (!v.m) purge('fb');
  }

  /* événement « inscription » : sans aucune donnée du formulaire */
  function watchForm() {
    var f = document.getElementById('inscription');
    if (!f) return;
    f.addEventListener('submit', function () {
      if (loaded.fb && window.fbq) window.fbq('track', 'Lead');
      if (loaded.ga && window.gtag) window.gtag('event', 'generate_lead');
    });
  }

  var CSS = '' +
    '.aokcc{position:fixed;left:16px;bottom:16px;z-index:2147483000;width:min(720px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;background:#fbf8f2;color:#13213c;border:1px solid #b8995a;border-radius:10px;box-shadow:0 12px 44px rgba(10,22,19,.38);padding:22px 24px;font:400 .98rem/1.55 var(--sans,"Jost","Helvetica Neue",Arial,sans-serif);text-align:left}' +
    '.aokcc:focus{outline:none}' +
    '.aokcc h2{margin:0 0 8px;font:400 1.4rem/1.2 var(--serif,Georgia,serif);color:#13213c}' +
    '.aokcc p{margin:0 0 14px;font-weight:300}' +
    '.aokcc a{color:inherit;text-underline-offset:3px}' +
    '.aokcc-row{display:flex;flex-wrap:wrap;gap:10px}' +
    '.aokcc button{font:inherit;font-weight:500;min-height:46px;padding:0 20px;border-radius:8px;cursor:pointer;border:1px solid #13213c}' +
    '.aokcc .cc-b{background:#13213c;color:#fbf8f2}' +
    '.aokcc .cc-b:hover{background:#22345a}' +
    '.aokcc .cc-o{background:transparent;color:#13213c}' +
    '.aokcc .cc-o:hover{background:rgba(19,33,60,.08)}' +
    '.aokcc button:focus-visible,.aokcc input:focus-visible+span{outline:2px solid #13213c;outline-offset:3px}' +
    '.aokcc fieldset{margin:0 0 16px;padding:0;border:0}' +
    '.aokcc legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
    '.aokcc .cc-opt{display:block;padding:14px 0;border-top:1px solid rgba(184,153,90,.55)}' +
    '.aokcc .cc-opt:last-child{border-bottom:1px solid rgba(184,153,90,.55)}' +
    '.aokcc .cc-line{display:flex;align-items:center;justify-content:space-between;gap:16px;cursor:pointer}' +
    '.aokcc .cc-name{font-family:var(--serif,Georgia,serif);font-size:1.15rem;font-weight:400}' +
    '.aokcc .cc-line input{position:absolute;opacity:0;width:1px;height:1px}' +
    '.aokcc .cc-sw{flex:none;position:relative;width:48px;height:28px;border-radius:14px;background:#c9c2b3;transition:background .15s}' +
    '.aokcc .cc-sw::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fbf8f2;transition:transform .15s}' +
    '.aokcc input:checked+.cc-sw{background:#13213c}' +
    '.aokcc input:checked+.cc-sw::after{transform:translateX(20px)}' +
    '.aokcc .cc-desc{margin:6px 64px 0 0;font-size:.94rem;font-weight:300;line-height:1.5}' +
    '@media (max-width:560px){.aokcc{left:8px;right:8px;bottom:8px;width:auto;max-height:calc(100vh - 16px);padding:18px 16px}.aokcc-row{flex-direction:column}.aokcc button{width:100%}.aokcc .cc-desc{margin-right:0}}' +
    '@media (prefers-reduced-motion:reduce){.aokcc .cc-sw,.aokcc .cc-sw::after{transition:none}}';

  function el(tag, attrs, html) {
    var n = document.createElement(tag), k;
    for (k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    if (html) n.innerHTML = html;
    return n;
  }

  function close() { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; }

  function choose(a, m) {
    var v = save(a, m);
    close();
    apply(v);
  }

  function open(view, fromUser) {
    close();
    var cur = read() || { a: false, m: false };
    root = el('div', { 'class': 'aokcc', role: 'region', 'aria-label': 'Choix sur les cookies', tabindex: '-1' });
    if (view === 'main') {
      root.innerHTML =
        '<h2>Vos choix sur les cookies</h2>' +
        '<p>Avec votre accord, nous mesurons la fréquentation du site (Google Analytics) et nous suivons nos publicités sur Facebook et Instagram (pixel Meta). Sans votre accord, rien de tout cela n’est activé. Vous pouvez changer d’avis à tout moment depuis le bas de page. <a href="confidentialite.html#cookies">En savoir plus</a></p>' +
        '<div class="aokcc-row"><button type="button" class="cc-b" data-a="no">Tout refuser</button><button type="button" class="cc-o" data-a="custom">Personnaliser</button><button type="button" class="cc-b" data-a="yes">Tout accepter</button></div>';
    } else {
      root.innerHTML =
        '<h2>Personnaliser mes choix</h2>' +
        '<fieldset><legend>Catégories de cookies</legend>' +
        '<div class="cc-opt"><label class="cc-line"><span class="cc-name">Mesure d’audience</span><input type="checkbox" id="cc-a"' + (cur.a ? ' checked' : '') + '><span class="cc-sw" aria-hidden="true"></span></label>' +
        '<p class="cc-desc">Google Analytics compte les visites et les pages vues, pour nous aider à améliorer le site. Aucune réponse du formulaire n’est envoyée à Google.</p></div>' +
        '<div class="cc-opt"><label class="cc-line"><span class="cc-name">Publicité Meta</span><input type="checkbox" id="cc-m"' + (cur.m ? ' checked' : '') + '><span class="cc-sw" aria-hidden="true"></span></label>' +
        '<p class="cc-desc">Le pixel Meta nous indique quelles inscriptions viennent de nos publicités et permet de vous les montrer à nouveau sur Facebook et Instagram. Aucune réponse du formulaire n’est envoyée à Meta.</p></div>' +
        '</fieldset>' +
        '<div class="aokcc-row"><button type="button" class="cc-b" data-a="save">Enregistrer mes choix</button><button type="button" class="cc-o" data-a="back">Retour</button></div>';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-a]') : null;
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'yes') choose(true, true);
      else if (a === 'no') choose(false, false);
      else if (a === 'custom') open('custom', true);
      else if (a === 'back') open('main', true);
      else if (a === 'save') choose(document.getElementById('cc-a').checked, document.getElementById('cc-m').checked);
    });
    document.body.appendChild(root);
    if (fromUser) root.focus();
  }

  function init() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cc-open]'), function (b) {
      b.hidden = false;
      b.addEventListener('click', function () { open('custom', true); });
    });
    watchForm();
    var v = read();
    if (v) apply(v); else open('main', false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
