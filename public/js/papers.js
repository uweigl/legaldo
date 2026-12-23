// Papers chosen before the case exists. A visitor adds photos on the home page or in /empezar (views/partials/papers.ejs);
// they wait in this browser (IndexedDB, never sent anywhere) and are uploaded, one by one, to the case that same form
// creates (/portal/casos/:id, [data-papers-case]). Papers that waited without a form being sent are offered, never sent
// on their own. Gone after the upload, on "Quitar", at sign-out (app.js) or after a day.
(function () {
  'use strict';
  var box = document.querySelector('[data-papers]');   // sent visible (hidden by CSS without script), so nothing under it moves when it is ready
  if (!window.indexedDB) { if (box) box.hidden = true; return; }
  var DAY = 864e5, MAX = 10, BYTES = 15 * 1024 * 1024, EXT = /\.(pdf|jpe?g|png|webp|heic|docx?|xlsx?)$/i, SENT = 'juris-papeles-enviar';
  var flag = { get: function () { try { return sessionStorage.getItem(SENT); } catch (e) { return null; } }, set: function (v) { try { if (v) sessionStorage.setItem(SENT, '1'); else sessionStorage.removeItem(SENT); } catch (e) { /* storage off */ } } };
  var dbp = null;
  function db() {
    return dbp || (dbp = new Promise(function (ok, no) {
      var r = indexedDB.open('juris-papeles', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('p', { keyPath: 'id', autoIncrement: true }); };
      r.onsuccess = function () { r.result.onversionchange = function () { r.result.close(); }; ok(r.result); };
      r.onerror = function () { no(r.error); };
    }));
  }
  function run(mode, fn) {
    return db().then(function (d) { return new Promise(function (ok, no) {
      var t = d.transaction('p', mode), q = fn(t.objectStore('p'));
      t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); };
    }); });
  }
  var drop = function (id) { return run('readwrite', function (s) { return s.delete(id); }); };
  function all() {
    return run('readonly', function (s) { return s.getAll(); }).then(function (list) {
      var old = list.filter(function (p) { return Date.now() - p.at > DAY; }); old.forEach(function (p) { drop(p.id).catch(function () {}); });
      return list.filter(function (p) { return old.indexOf(p) < 0; });
    });
  }
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var sound = function (n) { if (window.LegalSound) window.LegalSound.play(n); };
  // A camera photo has no useful name ("image.jpg" every time): the time tells them apart in the case
  var nameOf = function (f, n) { var g = /^(image|photo|foto)\.(\w+)$/i.exec(f.name); return g ? 'foto-' + new Date().toISOString().slice(0, 10) + '-' + n + '.' + g[2].toLowerCase() : f.name; };

  // ---------- choosing them ----------
  if (box) {
    var T = box.dataset, input = box.querySelector('[data-pp-input]'), list = box.querySelector('[data-pp-list]'), note = box.querySelector('[data-pp-note]'), err = box.querySelector('[data-pp-err]'), title = box.querySelector('[data-pp-title]'), first = title.textContent, said = box.querySelector('[data-pp-said]'), kept = Promise.resolve();
    var say = function (ts) { err.textContent = ''; ts.forEach(function (t) { err.append(el('span', '', t)); }); err.hidden = !ts.length; };
    window.JurisPapers = { kept: function () { return kept; } };   // settled when everything added so far is stored (home-start.js waits for it)
    var draw = function () {
      return all().then(function (ps) {
        list.textContent = '';
        ps.forEach(function (p) {
          var li = el('li'), pic = el('span', 'pp-pic', (/\.(\w+)$/.exec(p.name) || ['', ''])[1].toUpperCase());
          if (/^image\/(jpeg|png|webp)$/.test(p.blob.type)) { var c = el('canvas'); shrink(p.blob, c).then(function () { pic.textContent = ''; pic.append(c); }, function () {}); }
          var x = el('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', T.tDrop + ': ' + p.name);
          x.addEventListener('click', function () { say([]); drop(p.id).then(draw).then(function () { said.textContent = T.tGone + ': ' + p.name; input.focus({ preventScroll: true }); }); });
          li.append(pic, el('span', 'pp-name', p.name), x); list.append(li);
        });
        note.hidden = !ps.length; title.textContent = ps.length ? T.tMore : first; box.classList.toggle('has-papers', ps.length > 0);
        return ps.length;
      });
    };
    // The small picture beside the name (drawn: the page's rules allow no blob: images)
    var shrink = function (blob, c) {
      if (!window.createImageBitmap) return Promise.reject();
      return createImageBitmap(blob).then(function (b) { var k = Math.max(88 / b.width, 88 / b.height); c.width = c.height = 88; c.getContext('2d').drawImage(b, (88 - b.width * k) / 2, (88 - b.height * k) / 2, b.width * k, b.height * k); if (b.close) b.close(); });
    };
    var add = function (files) {
      var bad = [], added = []; say([]); files = [].slice.call(files);
      kept = kept.then(function () { return all(); }).then(function (ps) {
        var n = ps.length, chain = Promise.resolve(), many = false;
        // A photo's number goes on from the highest one there, so removing one never gives two the same name
        var no = ps.reduce(function (m, p) { var g = /^foto-[\d-]+-(\d+)\.\w+$/.exec(p.name); return Math.max(m, g ? Number(g[1]) : 0); }, 0);
        files.forEach(function (f) {
          var name = nameOf(f, no + 1);
          if (!EXT.test(name)) return bad.push(f.name + ': ' + T.tType);
          if (f.size > BYTES) return bad.push(f.name + ': ' + T.tBig);
          if (ps.some(function (p) { return (p.from || p.name) === f.name && p.blob.size === f.size; })) return;
          if (n >= MAX) { many = true; return; }
          n++; if (name !== f.name) no++; added.push(name); chain = chain.then(function () { return run('readwrite', function (s) { return s.add({ name: name, from: f.name, blob: f, at: Date.now() }); }); });
        });
        if (many) bad.push(T.tMany);
        return chain;
      }).then(draw).then(function () { say(bad); if (added.length) { said.textContent = T.tAdded + ': ' + added.join(', '); if (!bad.length) sound('page'); } }).catch(function () { say([T.tFail]); });
      return kept;
    };
    input.addEventListener('change', function () { var f = [].slice.call(input.files); input.value = ''; if (f.length) add(f); });
    ['dragover', 'dragleave', 'drop'].forEach(function (e) { box.addEventListener(e, function (ev) { ev.preventDefault(); box.classList.toggle('is-over', e === 'dragover'); if (e === 'drop' && ev.dataTransfer) add(ev.dataTransfer.files); }); });
    draw().catch(function () { box.hidden = true; /* private mode without storage: the box stays out of the way */ });
    // Sent with the case: only the page that case opens may upload them
    flag.set(false);
    var form = box.closest('form[action="/empezar"]');
    if (form) form.addEventListener('submit', function () { flag.set(true); });
  }

  // ---------- into the case ----------
  var into = document.querySelector('[data-papers-case]');
  if (into) all().then(function (ps) {
    if (!ps.length) return flag.set(false);
    var D = into.dataset, line = into.querySelector('[data-pc-line]'), bar = into.querySelector('progress'), acts = into.querySelector('[data-pc-acts]'), go = into.querySelector('[data-pc-go]'), no = into.querySelector('[data-pc-no]'), see = into.querySelector('[data-pc-see]');
    var fill = function (t, a, b) { return t.replace('{a}', a).replace('{n}', b); }, count = ps.length;
    into.hidden = false;
    var send = function () {
      flag.set(false); acts.hidden = true; bar.hidden = false; bar.max = count;
      var left = ps.slice();
      var next = function () {
        if (!left.length) {
          bar.hidden = true; into.classList.add('is-done'); line.textContent = count === 1 ? D.tDone1 : fill(D.tDone, count, count); see.hidden = false; sound('seal'); return;
        }
        var p = left[0]; line.textContent = fill(D.tGoing, count - left.length + 1, count);
        var fd = new FormData(); fd.append('_csrf', into.querySelector('[name=_csrf]').value); fd.append('espera', '1'); fd.append('file', p.blob, p.name);
        return fetch(D.papersCase, { method: 'POST', body: fd, credentials: 'same-origin', headers: { 'X-Upload': '1', Accept: 'application/json' } })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
          .then(function (j) { if (!j.ok) throw 0; return drop(p.id); })
          .then(function () { left.shift(); bar.value = count - left.length; return next(); });
      };
      next().catch(function () { ps = left; count = left.length; bar.hidden = true; line.textContent = D.tFail; go.textContent = D.tRetry; acts.hidden = false; sound('error'); });
    };
    go.addEventListener('click', send);
    no.addEventListener('click', function () { Promise.all(ps.map(function (p) { return drop(p.id); })).then(function () { into.hidden = true; }); });
    if (flag.get()) send();
    else { line.textContent = count === 1 ? D.tAsk1 : fill(D.tAsk, count, count); acts.hidden = false; }
  }).catch(function () { /* nothing kept here */ });
})();
