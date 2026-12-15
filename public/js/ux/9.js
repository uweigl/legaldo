// UX agent 9: accessibility stopgaps applied at runtime. Each block names the source fix for the file's owner.
(function () {
  'use strict';
  var en = document.documentElement.lang === 'en';
  var t = function (es, e) { return en ? e : es; };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One polite live region for announcements that the page shows only visually
  var live = document.createElement('div');
  live.className = 'a11y9-live'; live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status');
  document.body.appendChild(live);
  var sayT = 0;
  var say = function (text) { clearTimeout(sayT); live.textContent = ''; sayT = setTimeout(function () { live.textContent = text; }, 120); };

  // Reduced motion: scripted "smooth" scrolling becomes instant (source: app.js scrollIntoView calls)
  if (calm && Element.prototype.scrollIntoView) {
    var siv = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (o) {
      if (o && typeof o === 'object' && o.behavior === 'smooth') o = Object.assign({}, o, { behavior: 'auto' });
      return siv.call(this, o);
    };
  }

  // Landmarks: content outside header/main/footer gets a named region (source: top.ejs, bottom.ejs)
  var region = function (sel, role, label) { document.querySelectorAll(sel).forEach(function (n) { if (!n.getAttribute('role')) n.setAttribute('role', role); if (label && !n.getAttribute('aria-label')) n.setAttribute('aria-label', label); }); };
  region('.lang-offer', 'region', 'Language');
  region('.secure-strip', 'region', t('Área privada', 'Private area'));
  var lia = document.querySelector('body > details.lia');
  if (lia) { var aside = document.createElement('aside'); aside.setAttribute('aria-label', lia.getAttribute('aria-label') || t('Ayuda', 'Help')); lia.parentNode.insertBefore(aside, lia); aside.appendChild(lia); }
  // A preview that scrolls must be reachable with the keyboard (source: library template views, #vista-previa)
  document.querySelectorAll('#vista-previa').forEach(function (n) { if (n.scrollHeight > n.clientHeight + 4 && !n.hasAttribute('tabindex')) { n.tabIndex = 0; n.setAttribute('role', 'region'); n.setAttribute('aria-label', t('Vista previa del documento', 'Document preview')); } });

  // Result message present at page load is not read by screen readers: repeat it (source: top.ejs flash)
  var flash = document.querySelector('.flash-toast p');
  if (flash) setTimeout(function () { say(flash.textContent.trim()); }, 600);

  // Quick search: the header control behaves as a button and results are announced (source: top.ejs, app.js)
  var findBtn = document.querySelector('[data-find]');
  if (findBtn) {
    findBtn.setAttribute('role', 'button'); findBtn.setAttribute('aria-haspopup', 'dialog');
    findBtn.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); findBtn.click(); } });
    document.querySelectorAll('[data-open-find]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); findBtn.click(); }); });
    var wired = false;
    var wire = function () {
      var dlg = document.querySelector('dialog.find'); if (!dlg || wired) return; wired = true;
      var input = dlg.querySelector('input'), list = dlg.querySelector('.find-list');
      dlg.setAttribute('aria-label', findBtn.dataset.findTitle || t('Buscar', 'Search'));
      list.id = list.id || 'find-list';
      input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', list.id); input.setAttribute('aria-expanded', 'true'); input.setAttribute('aria-autocomplete', 'list');
      var sync = function () {
        var rows = list.querySelectorAll('.find-row'), on = null;
        list.querySelectorAll('.find-group').forEach(function (g) { g.setAttribute('role', 'presentation'); });
        rows.forEach(function (r, i) { r.id = 'find-row-' + i; var sel = r.classList.contains('on'); r.setAttribute('aria-selected', String(sel)); if (sel) on = r; });
        if (on) input.setAttribute('aria-activedescendant', on.id); else input.removeAttribute('aria-activedescendant');
        if (list.querySelector('.find-none')) list.removeAttribute('role'); else list.setAttribute('role', 'listbox');
        return rows.length;
      };
      var countT = 0;
      new MutationObserver(function (muts) {
        var n = sync();
        if (!muts.some(function (m) { return m.type === 'childList'; })) return;
        clearTimeout(countT);
        countT = setTimeout(function () {
          var none = list.querySelector('.find-none p');
          say(none ? none.textContent : n === 1 ? t('1 resultado', '1 result') : n + t(' resultados', ' results'));
        }, 500);
      }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      sync();
    };
    new MutationObserver(wire).observe(document.body, { childList: true });
    wire();
  }

  // Legal-term popovers: the definition is announced, and its link is reachable with Tab (source: app.js "term-pop")
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.term'); if (!b) return;
    setTimeout(function () { var pop = document.getElementById('term-pop'); if (pop && !pop.hidden && b.getAttribute('aria-expanded') === 'true') say(b.dataset.t + ': ' + b.dataset.s); }, 60);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var pop = document.getElementById('term-pop'); if (!pop || pop.hidden) return;
    var a = pop.querySelector('a'), cur = document.querySelector('button.term[aria-expanded="true"]');
    if (!a || !cur) return;
    if (document.activeElement === cur && !e.shiftKey) { e.preventDefault(); a.focus(); }
    else if (document.activeElement === a) { e.preventDefault(); cur.focus(); if (!e.shiftKey) cur.click(); }
  });
  var tp = function () { var pop = document.getElementById('term-pop'); if (pop) pop.querySelectorAll('a').forEach(function (a) { if (a.textContent.trim() === '→') a.setAttribute('aria-label', t('Ver en el glosario: ', 'See in the glossary: ') + (a.getAttribute('aria-label') || '').replace(/^.*: /, '')); }); };
  document.addEventListener('click', function () { setTimeout(tp, 80); });

  // Live conversation: new messages, "news on this case" and a lost connection are announced in words,
  // so the chime is never the only signal (source: app.js live conversation, partials/thread.ejs)
  var thread = document.querySelector('[data-thread]');
  if (thread) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { m.addedNodes.forEach(function (li) {
        if (li.nodeType !== 1 || !li.classList.contains('msg')) return;
        var who = li.querySelector('.msg-meta strong'), body = li.querySelector('.msg-body');
        say((li.classList.contains('msg-mine') ? t('Mensaje enviado', 'Message sent') : t('Mensaje nuevo de ', 'New message from ') + (who ? who.textContent : '')) + (body && !li.classList.contains('msg-mine') ? ': ' + body.textContent.slice(0, 300) : ''));
      }); });
    }).observe(thread, { childList: true });
    var dot = thread.parentNode.querySelector('.live-dot');
    if (dot) {
      var note = document.createElement('span'); note.hidden = true; note.textContent = t(' (sin conexión: reintentando; recargue la página si continúa)', ' (offline: retrying; reload the page if it continues)'); dot.appendChild(note);
      new MutationObserver(function () { var off = dot.classList.contains('off'); if (off === !note.hidden) return; note.hidden = !off; if (off) say(t('Se perdió la conexión en vivo con la conversación.', 'The live connection to the conversation was lost.')); }).observe(dot, { attributes: true, attributeFilter: ['class'] });
    }
    new MutationObserver(function (muts) { muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.classList.contains('case-news')) n.setAttribute('role', 'status'); if (n.nodeType === 1 && n.classList.contains('new-pill')) say(n.textContent.replace(/[^\p{L}\p{N} ]/gu, '').trim()); }); }); }).observe(document.body, { childList: true, subtree: true });
  }

  // Uploads: "uploading…" is announced (source: app.js uploads; add aria-live to .drop-title)
  document.querySelectorAll('form[data-drop] .drop-title').forEach(function (n) { n.setAttribute('aria-live', 'polite'); });

  // Success messages wait while they are being read: hovering or focusing keeps them (source: app.js flash-toast)
  document.querySelectorAll('.flash-toast').forEach(function (n) {
    var keep = function () { n.classList.remove('is-leaving'); };
    new MutationObserver(function () { if (n.classList.contains('is-leaving') && (n.matches(':hover') || n.contains(document.activeElement))) keep(); }).observe(n, { attributes: true, attributeFilter: ['class'] });
    n.addEventListener('pointerenter', keep); n.addEventListener('focusin', keep);
  });
})();
