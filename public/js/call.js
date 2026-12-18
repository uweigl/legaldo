// LeoDO video room. Two people, straight between their browsers (WebRTC); the server only relays the setup
// messages (src/calls.js). The lawyer's browser makes the offer; the client's answers. Either side can leave and
// come back: a "hello" starts a fresh connection.
(function () {
  'use strict';
  var root = document.querySelector('[data-call]');
  if (!root) return;
  var T = function (k) { return root.getAttribute('data-t-' + k) || ''; };
  var $ = function (s) { return root.querySelector(s); };
  var statusEl = $('[data-call-status]'), waitEl = $('[data-call-wait]'), remote = $('[data-call-remote]'), self = $('[data-call-self]'), timer = $('[data-call-timer]');
  var btn = function (a) { return root.querySelector('[data-act="' + a + '"]'); };
  var say = function (t) { statusEl.textContent = t; };
  var url = root.getAttribute('data-url');
  var lawyer = root.getAttribute('data-role') === 'lawyer';
  var ice = []; try { ice = JSON.parse(root.getAttribute('data-ice')) || []; } catch (e) { ice = []; }
  var csrfInput = document.querySelector('[data-call-csrf] input[name="_csrf"]');
  var csrf = csrfInput ? csrfInput.value : '';

  if (!window.RTCPeerConnection || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    say(T('old')); btn('join').hidden = true; return;
  }

  var stream = null, pc = null, after = -1, joined = false, pending = [], polling = null, startedAt = 0, tick = null, failTimer = null;
  var sid = '', peerLeft = false;
  var micOn = true, camOn = true, sharing = null, facing = 'user', peerWasHere = false;

  function setVideo(on) { root.classList.toggle('has-remote', !!on); }

  function getMedia() {
    var v = { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } };
    var a = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    return navigator.mediaDevices.getUserMedia({ video: v, audio: a })
      .catch(function () { return navigator.mediaDevices.getUserMedia({ audio: a }).then(function (s) { say(T('audio')); return s; }); });
  }

  function showSelf(s) {
    stream = s; self.srcObject = s;
    var hasVideo = s.getVideoTracks().length > 0;
    btn('cam').hidden = !hasVideo;
    root.classList.toggle('no-cam', !hasVideo);
    // Phones have a front and a back camera; computers usually one.
    if (hasVideo && /Android|iPhone|iPad/i.test(navigator.userAgent)) btn('flip').hidden = false;
  }

  // Preview first, so the person sees and hears themselves before joining.
  getMedia().then(showSelf).catch(function () { say(T('nocam')); });

  function send(kind, body) {
    var data = new URLSearchParams();
    data.set('_csrf', csrf); data.set('kind', kind);
    if (body !== undefined) data.set('body', JSON.stringify(body));
    return fetch(url + '/s', { method: 'POST', body: data, credentials: 'same-origin' }).catch(function () {});
  }

  function closePc() {
    if (pc) { try { pc.ontrack = pc.onicecandidate = pc.onconnectionstatechange = null; pc.close(); } catch (e) { /* closed */ } }
    pc = null; pending = []; remote.srcObject = null; setVideo(false); stopTimer();
  }

  function startTimer() {
    if (tick) return;
    startedAt = Date.now(); timer.hidden = false;
    tick = setInterval(function () {
      var s = Math.floor((Date.now() - startedAt) / 1000);
      timer.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 1000);
  }
  function stopTimer() { clearInterval(tick); tick = null; timer.hidden = true; }

  function newPc() {
    closePc();
    pc = new RTCPeerConnection({ iceServers: ice });
    if (stream) stream.getTracks().forEach(function (t) { pc.addTrack(t, stream); });
    // Receive picture and sound even when this side has no camera.
    if (!stream || !stream.getVideoTracks().length) pc.addTransceiver('video', { direction: 'recvonly' });
    if (!stream || !stream.getAudioTracks().length) pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.ontrack = function (e) { remote.srcObject = e.streams[0] || new MediaStream([e.track]); setVideo(true); };
    pc.onicecandidate = function (e) { if (e.candidate) send('ice', { sid: sid, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
    pc.onconnectionstatechange = function () {
      var st = pc && pc.connectionState;
      if (st === 'connected') { peerLeft = false; clearTimeout(failTimer); say(T('on')); waitEl.hidden = true; startTimer(); }
      else if (st === 'failed') { say(T('failed')); waitEl.hidden = false; if (lawyer) offer(true); }
      else if (st === 'disconnected') { say(T('connecting')); }
    };
    clearTimeout(failTimer);
    failTimer = setTimeout(function () { if (pc && pc.connectionState !== 'connected') { say(T('failed')); waitEl.hidden = false; } }, 25000);
    return pc;
  }

  // Every attempt has its own id (sid): answers and candidates from an older attempt are ignored.
  function offer(restart) {
    if (!pc || !restart) { newPc(); sid = Math.random().toString(36).slice(2); }
    say(T('connecting'));
    var mine = pc;
    return pc.createOffer(restart ? { iceRestart: true } : undefined)
      .then(function (o) { return mine.setLocalDescription(o); })
      .then(function () { if (mine === pc) send('offer', { sid: sid, d: pc.localDescription }); })
      .catch(function () {});
  }

  function flush() {
    var list = pending; pending = [];
    list.forEach(function (c) { pc.addIceCandidate(c).catch(function () {}); });
  }

  function handle(sig) {
    var body = null; try { body = sig.body ? JSON.parse(sig.body) : null; } catch (e) { body = null; }
    if (sig.kind === 'hello') {
      // The lawyer's browser starts every connection; the client's answers a lawyer's hello with its own.
      if (lawyer) offer(false); else { closePc(); send('hello'); say(T('connecting')); }
    } else if (sig.kind === 'offer' && !lawyer && body && body.d) {
      // A restart of the same attempt keeps the connection; a new attempt starts a fresh one.
      if (!pc || body.sid !== sid) { newPc(); sid = body.sid; }
      var mine = pc;
      pc.setRemoteDescription(body.d)
        .then(function () { flush(); return mine.createAnswer(); })
        .then(function (a) { return mine.setLocalDescription(a); })
        .then(function () { if (mine === pc) send('answer', { sid: sid, d: pc.localDescription }); })
        .catch(function () {});
    } else if (sig.kind === 'answer' && lawyer && pc && body && body.sid === sid && pc.signalingState === 'have-local-offer') {
      pc.setRemoteDescription(body.d).then(flush).catch(function () {});
    } else if (sig.kind === 'ice' && body && body.c && body.sid === sid) {
      if (pc && pc.remoteDescription) pc.addIceCandidate(body.c).catch(function () {});
      else pending.push(body.c);
    } else if (sig.kind === 'bye') {
      closePc(); waitEl.hidden = false;
      if (body && body.end) { say(T('closed')); stop(); } else { peerLeft = true; say(T('left')); }
    }
  }

  function poll() {
    return fetch(url + '/s?after=' + after, { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j) return;
        if (j.ended) { closePc(); say(T('closed')); stop(); return; }
        // Before joining, only who is there matters; setup messages are read once in the call.
        if (!joined) { if (j.peer !== peerWasHere && j.peer) say(T('here')); peerWasHere = j.peer; return; }
        var first = after < 0;
        after = j.last;
        if (first && joined) send('hello');
        (j.signals || []).forEach(handle);
        if (!pc && !root.classList.contains('is-over')) say(peerLeft ? T('left') : j.peer ? T('here') : T('wait'));
        peerWasHere = j.peer;
      })
      .catch(function () {});
  }

  function loop() { polling = setTimeout(function () { poll().then(function () { if (polling) loop(); }); }, joined ? 1000 : 3000); }

  function join() {
    joined = true;
    btn('join').hidden = true; btn('hang').hidden = false;
    if (navigator.mediaDevices.getDisplayMedia && !/Android|iPhone|iPad/i.test(navigator.userAgent)) btn('share').hidden = false;
    root.classList.add('is-in');
    say(T('wait'));
    root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    after = -1;
    clearTimeout(polling); polling = null;
    poll().then(loop);
  }

  function stop() {
    clearTimeout(polling); polling = null; joined = false;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (sharing) sharing.getTracks().forEach(function (t) { t.stop(); });
    btn('hang').hidden = true; btn('share').hidden = true; btn('mic').hidden = true; btn('cam').hidden = true; btn('flip').hidden = true;
    root.classList.remove('is-in'); root.classList.add('is-over');
  }

  function hang() {
    send('bye');
    closePc(); stop(); waitEl.hidden = false; say(T('ended'));
  }

  function setLabel(b, text, pressed) { b.querySelector('span').textContent = text; b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); }

  function swapVideoTrack(track) {
    if (!pc) return;
    pc.getSenders().forEach(function (s) { if (s.track && s.track.kind === 'video') s.replaceTrack(track).catch(function () {}); });
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'join') join();
    else if (act === 'hang') hang();
    else if (act === 'mic' && stream) {
      micOn = !micOn; stream.getAudioTracks().forEach(function (t) { t.enabled = micOn; });
      setLabel(b, micOn ? T('mic-on') : T('mic-off'), !micOn);
    } else if (act === 'cam' && stream) {
      camOn = !camOn; stream.getVideoTracks().forEach(function (t) { t.enabled = camOn; });
      root.classList.toggle('cam-off', !camOn);
      setLabel(b, camOn ? T('cam-on') : T('cam-off'), !camOn);
    } else if (act === 'flip' && stream) {
      facing = facing === 'user' ? 'environment' : 'user';
      navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } }).then(function (s) {
        var nt = s.getVideoTracks()[0];
        stream.getVideoTracks().forEach(function (t) { stream.removeTrack(t); t.stop(); });
        nt.enabled = camOn; stream.addTrack(nt); self.srcObject = stream; swapVideoTrack(nt);
        root.classList.toggle('self-back', facing === 'environment');
      }).catch(function () {});
    } else if (act === 'share') {
      if (sharing) {
        sharing.getTracks().forEach(function (t) { t.stop(); });
      } else {
        navigator.mediaDevices.getDisplayMedia({ video: true }).then(function (s) {
          sharing = s;
          var st = s.getVideoTracks()[0];
          swapVideoTrack(st); self.srcObject = s; setLabel(b, T('unshare'), true);
          st.onended = function () {
            sharing = null; var cam = stream && stream.getVideoTracks()[0];
            if (cam) swapVideoTrack(cam); self.srcObject = stream; setLabel(b, T('share'), false);
          };
        }).catch(function () {});
      }
    }
  });

  // Closing the tab says goodbye, so the other side is not left waiting on a frozen picture.
  addEventListener('pagehide', function () {
    if (!joined || !navigator.sendBeacon) return;
    var data = new URLSearchParams(); data.set('_csrf', csrf); data.set('kind', 'bye');
    navigator.sendBeacon(url + '/s', data);
  });

  // Before joining, a slower check tells the person whether the other side is already there.
  poll().then(loop);
})();
