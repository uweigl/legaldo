// Despacho → Probar videollamadas: camera and microphone, STUN, and a real round trip through the firm's relay
// (two connections on this page that may only use the relay, passing one message).
(function () {
  'use strict';
  var root = document.querySelector('[data-vt]');
  if (!root) return;
  var ice = []; try { ice = JSON.parse(root.getAttribute('data-ice')) || []; } catch (e) { ice = []; }
  var T = function (k) { return root.getAttribute('data-t-' + k); };
  var step = function (name) { return root.querySelector('[data-vt-step="' + name + '"]'); };
  function mark(name, state) {
    var li = step(name), res = li.querySelector('.vt-res');
    li.className = 'vt-' + state;
    res.textContent = state === 'ok' ? '✅ ' + T('ok') : state === 'bad' ? '❌ ' + T('bad') : state === 'skip' ? '➖ ' + T('skip') : '⏳ ' + T('run');
    li.querySelector('[data-vt-why]').hidden = !(state === 'bad' || state === 'skip');
  }
  var stunOnly = ice.map(function (s) { var u = [].concat(s.urls).filter(function (x) { return /^stuns?:/.test(x); }); return u.length ? { urls: u } : null; }).filter(Boolean);
  var turns = ice.filter(function (s) { return [].concat(s.urls).some(function (x) { return /^turns?:/.test(x); }); });

  // The camera stays on after the test so the lawyer sees the picture, until "Apagar la cámara" or leaving the page.
  // The bar shows the microphone's level: a permission given to a muted or wrong microphone also says "yes".
  var self = root.querySelector('[data-vt-self]'), mic = root.querySelector('[data-vt-mic]'), bar = mic.querySelector('meter'), stream = null, ear = null, timer = 0;
  function off() {
    clearInterval(timer);
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (ear) ear.close().catch(function () {});
    stream = ear = self.srcObject = null; mic.hidden = true;
  }
  function listen() {
    mic.hidden = false;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { bar.hidden = true; mic.querySelector('label').hidden = true; return; }
    ear = new Ctx(); var a = ear.createAnalyser(), data = new Uint8Array(512); a.fftSize = 512;
    ear.createMediaStreamSource(stream).connect(a);
    timer = setInterval(function () { a.getByteTimeDomainData(data); var top = 0; for (var i = 0; i < data.length; i++) top = Math.max(top, Math.abs(data[i] - 128)); bar.value = Math.min(1, top / 40); }, 100);
  }
  root.querySelector('[data-vt-off]').addEventListener('click', off);

  function media() {
    off(); mark('media', 'run');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { mark('media', 'bad'); return Promise.resolve(); }
    return navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(function (s) { stream = s; self.srcObject = s; mark('media', 'ok'); try { listen(); } catch (e) { bar.hidden = true; } })
      .catch(function () { mark('media', 'bad'); });
  }

  function stun() {
    mark('stun', 'run');
    return new Promise(function (done) {
      if (!stunOnly.length || !window.RTCPeerConnection) { mark('stun', 'bad'); return done(); }
      var pc = new RTCPeerConnection({ iceServers: stunOnly }), found = false;
      pc.createDataChannel('x');
      pc.onicecandidate = function (e) { if (e.candidate && / typ srflx /.test(e.candidate.candidate)) found = true; if (!e.candidate || found) finish(); };
      var t = setTimeout(finish, 8000);
      function finish() { clearTimeout(t); if (!pc) return; pc.close(); pc = null; mark('stun', found ? 'ok' : 'bad'); done(); }
      pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).catch(finish);
    });
  }

  function relay() {
    if (!turns.length) { mark('relay', 'skip'); return Promise.resolve(); }
    mark('relay', 'run');
    return new Promise(function (done) {
      var cfg = { iceServers: turns, iceTransportPolicy: 'relay' };
      var a = new RTCPeerConnection(cfg), b = new RTCPeerConnection(cfg), ok = false;
      a.onicecandidate = function (e) { if (e.candidate) b.addIceCandidate(e.candidate).catch(function () {}); };
      b.onicecandidate = function (e) { if (e.candidate) a.addIceCandidate(e.candidate).catch(function () {}); };
      var ch = a.createDataChannel('leodo');
      ch.onopen = function () { ch.send('hola'); };
      b.ondatachannel = function (e) { e.channel.onmessage = function (m) { if (m.data === 'hola') { ok = true; finish(); } }; };
      var t = setTimeout(finish, 15000);
      function finish() { clearTimeout(t); if (!a) return; a.close(); b.close(); a = b = null; mark('relay', ok ? 'ok' : 'bad'); root.setAttribute('data-vt-relay', ok ? 'ok' : 'bad'); done(); }
      a.createOffer().then(function (o) { return a.setLocalDescription(o); })
        .then(function () { return b.setRemoteDescription(a.localDescription); })
        .then(function () { return b.createAnswer(); })
        .then(function (x) { return b.setLocalDescription(x); })
        .then(function () { return a.setRemoteDescription(b.localDescription); })
        .catch(finish);
    });
  }

  root.querySelector('[data-vt-go]').addEventListener('click', function (e) {
    var btn = e.currentTarget; btn.disabled = true;
    media().then(stun).then(relay).then(function () { btn.disabled = false; root.setAttribute('data-vt-done', '1'); });
  });
})();
