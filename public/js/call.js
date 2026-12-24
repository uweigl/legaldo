// Juris video room. Two people, straight between their browsers (WebRTC); the server only relays the setup
// messages (src/calls.js). The lawyer's browser makes the offer; the client's answers. Either side can leave and
// come back: a "hello" starts a fresh connection. A line that drops is picked up again by itself: the lawyer's
// browser looks for a new path (ICE restart), and if that does not help the client's asks for a fresh connection.
(function () {
  'use strict';
  var root = document.querySelector('[data-call]');
  if (!root) return;
  var T = function (k) { return root.getAttribute('data-t-' + k) || ''; };
  var $ = function (s) { return root.querySelector(s); };
  var statusEl = $('[data-call-status]'), waitEl = $('[data-call-wait]'), remote = $('[data-call-remote]'), self = $('[data-call-self]'), timer = $('[data-call-timer]');
  var btn = function (a) { return root.querySelector('[data-act="' + a + '"]'); };
  var say = function (t) { if (statusEl.textContent !== t) statusEl.textContent = t; };   // the same words again are not read out again
  var url = root.getAttribute('data-url');
  var lawyer = root.getAttribute('data-role') === 'lawyer';
  var ice = []; try { ice = JSON.parse(root.getAttribute('data-ice')) || []; } catch (e) { ice = []; }
  var csrfInput = document.querySelector('[data-call-csrf] input[name="_csrf"]');
  var csrf = csrfInput ? csrfInput.value : '';

  if (!window.RTCPeerConnection || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    say(T('old')); btn('join').hidden = true; return;
  }

  var stream = null, pc = null, after = -1, joined = false, pending = [], early = null, polling = null, startedAt = 0, tick = null, failTimer = null;
  var sid = '', peerLeft = false, talkedMs = 0, chan = null, unread = 0, statsTimer = null, lastStats = null, declined = false;
  var stage = $('.call-stage'), chatBox = $('[data-call-chat]'), chatLog = $('[data-chat-log]'), chatForm = $('[data-chat-form]'), netEl = $('[data-call-net]');
  var baseTitle = document.title, titleFlash = null;
  var devEl = $('[data-call-dev]'), devText = $('[data-call-dev-text]'), peerEl = $('[data-call-peer]'), retryRow = $('[data-call-retry]'), afterEl = $('[data-call-after]');
  var state = null, over = false, ending = false, asking = null, tries = 0, healTimer = null, offerNo = 0, pollFails = 0, lock = null, mediaNo = 0;
  var micOn = true, camOn = true, sharing = null, facing = 'user', peerWasHere = false;

  var phone = /Android|iPhone|iPad/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);   // an iPad says it is a Mac

  function setVideo(on) { root.classList.toggle('has-remote', !!on); }

  // The words over the picture. "bad" adds the button to try again.
  function wait(text, bad) { say(text); waitEl.hidden = false; retryRow.hidden = !bad; }

  // ---- camera and microphone ----
  // Both; else the microphone alone; else the camera alone. What is missing is said under the picture, with why
  // (no permission, none found, another app has it) and a button to try again.
  function getMedia() {
    var v = { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } };
    var a = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    var ask = function (c) { return navigator.mediaDevices.getUserMedia(c); };
    return ask({ video: v, audio: a }).catch(function (why) {
      return ask({ audio: a }).then(function (s) { return { s: s, note: T('audio') }; }, function () {
        return ask({ video: v }).then(function (s) { return { s: s, note: T('nomic') }; }, function () { throw why; });
      });
    }).then(function (x) { return x.s ? x : { s: x, note: '' }; });
  }

  function device(text) {
    devText.textContent = text; devEl.hidden = !text;
  }

  function showSelf(s) {
    if (stream && stream !== s) stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
    stream = s; if (!sharing) self.srcObject = s;
    var hasVideo = s.getVideoTracks().length > 0, hasAudio = s.getAudioTracks().length > 0;
    btn('cam').hidden = !hasVideo; btn('mic').hidden = !hasAudio;
    root.classList.toggle('no-cam', !hasVideo && !sharing);
    s.getAudioTracks().forEach(function (t) { t.enabled = micOn; });
    s.getVideoTracks().forEach(function (t) { t.enabled = camOn; });
    // Unplugged, or taken by another app: say so, with the button to get it back
    s.getTracks().forEach(function (t) { t.onended = function () { if (!over) device(T(t.kind === 'audio' ? 'lostmic' : 'lostcam')); }; });
    // Phones have a front and a back camera; computers usually one.
    btn('flip').hidden = !(hasVideo && phone);
  }

  // Preview first, so the person sees and hears themselves before joining. Asked again from the button under the picture.
  function media() {
    if (asking) return;
    var no = ++mediaNo; asking = true; device('');
    getMedia().then(function (x) {
      asking = null;
      if (over || no !== mediaNo) { x.s.getTracks().forEach(function (t) { t.stop(); }); return; }
      showSelf(x.s); device(x.note);
      if (joined) renew();   // already in the call: bring the picture and sound in
    }).catch(function (e) {
      asking = null; if (over) return;
      var n = e && e.name;
      if (!stream) { btn('cam').hidden = btn('mic').hidden = true; root.classList.add('no-cam'); }
      device(T(n === 'NotFoundError' || n === 'OverconstrainedError' ? 'none' : n === 'NotReadableError' || n === 'AbortError' ? 'inuse' : 'nocam'));
    });
  }

  // What goes out as the picture: the shared screen while sharing, else the camera
  function outVideo() { return (sharing && sharing.getVideoTracks()[0]) || (stream && stream.getVideoTracks()[0]) || null; }

  // ---- setup messages ----
  // A request that hangs counts as failed. A setup message that did not get through is sent again a few times.
  function timed(u, opt, ms) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms);
    opt.signal = c.signal; opt.credentials = 'same-origin';
    return fetch(u, opt).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }
  function send(kind, body, n) {
    var data = new URLSearchParams();
    data.set('_csrf', csrf); data.set('kind', kind);
    if (body !== undefined) data.set('body', JSON.stringify(body));
    return timed(url + '/s', { method: 'POST', body: data }, 8000).then(function (r) { if (r.status >= 500) throw r; }).catch(function () {
      // An older attempt's messages are of no use any more
      if (over || (n || 0) >= 5 || (body && body.sid && body.sid !== sid)) return;
      setTimeout(function () { if (!over && !(body && body.sid && body.sid !== sid)) send(kind, body, (n || 0) + 1); }, 700 * ((n || 0) + 1));
    });
  }

  function closePc() {
    clearTimeout(healTimer); clearTimeout(failTimer); healTimer = null;
    if (pc) { try { pc.ontrack = pc.onicecandidate = pc.onconnectionstatechange = pc.ondatachannel = null; pc.close(); } catch (e) { /* closed */ } }
    if (chan) { try { chan.close(); } catch (e) { /* closed */ } chan = null; }
    if (state) { try { state.close(); } catch (e) { /* closed */ } state = null; }
    peerEl.hidden = true;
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
  function stopTimer() { if (tick) talkedMs += Date.now() - startedAt; clearInterval(tick); tick = null; timer.hidden = true; stopStats(); }
  function talkedSecs() { return Math.round((talkedMs + (tick ? Date.now() - startedAt : 0)) / 1000); }

  // ---- text chat beside the picture: straight between the browsers like the call, never stored ----
  function chatLine(text, mine) {
    var li = document.createElement('li');
    li.className = mine ? 'me' : 'them';
    li.textContent = text;
    chatLog.appendChild(li);
    chatLog.scrollTop = chatLog.scrollHeight;
    if (!mine && chatBox.hidden) { unread++; btn('chat').querySelector('b').textContent = unread; btn('chat').classList.add('has-unread'); }
  }
  function setChan(ch) {
    chan = ch;
    ch.onopen = function () { chatForm.querySelector('input').disabled = false; chatForm.querySelector('button').disabled = false; btn('chat').hidden = false; };
    ch.onclose = function () { if (chan && chan !== ch) return; chatForm.querySelector('input').disabled = true; chatForm.querySelector('button').disabled = true; };
    ch.onmessage = function (e) { chatLine(String(e.data).slice(0, 2000), false); };
  }
  chatForm.addEventListener('submit', function (e) {
    e.preventDefault(); e.stopPropagation();
    var input = chatForm.querySelector('input'), text = input.value.trim().slice(0, 2000);
    if (!text || !chan || chan.readyState !== 'open') return;
    chan.send(text); chatLine(text, true); input.value = ''; input.focus();
  });

  // ---- each side tells the other whether its microphone and camera are on, so silence or a black picture has a reason ----
  function tellPeer() {
    if (!state || state.readyState !== 'open') return;
    var a = stream && stream.getAudioTracks()[0], v = outVideo();
    try { state.send(JSON.stringify({ mic: !!(a && a.enabled && a.readyState === 'live'), cam: !!(v && v.enabled && v.readyState === 'live') })); } catch (e) { /* closing */ }
  }
  function setState(ch) {
    state = ch; ch.onopen = tellPeer;
    ch.onmessage = function (e) {
      var x = null; try { x = JSON.parse(e.data); } catch (err) { return; }
      if (!x) return;
      var text = !x.mic && !x.cam ? T('peer-both') : !x.mic ? T('peer-mic') : !x.cam ? T('peer-cam') : '';
      peerEl.textContent = text; peerEl.hidden = !text;
    };
  }

  // ---- how the line is doing: a short hint when the picture is likely to stutter ----
  function stopStats() { clearInterval(statsTimer); statsTimer = null; lastStats = null; netEl.hidden = true; }
  function startStats() {
    if (statsTimer || !pc || !pc.getStats) return;
    statsTimer = setInterval(function () {
      if (!pc) return stopStats();
      pc.getStats().then(function (rep) {
        var rtt = 0, lost = 0, got = 0;
        rep.forEach(function (x) {
          if (x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded' && x.currentRoundTripTime) rtt = x.currentRoundTripTime;
          if (x.type === 'inbound-rtp' && !x.isRemote) { lost += x.packetsLost || 0; got += x.packetsReceived || 0; }
        });
        var loss = 0;
        if (lastStats) { var dl = lost - lastStats.lost, dg = got - lastStats.got; loss = dl + dg > 0 ? dl / (dl + dg) : 0; }
        lastStats = { lost: lost, got: got };
        netEl.hidden = !(rtt > 0.45 || loss > 0.06);
      }).catch(function () {});
    }, 4000);
  }

  function flashTitle(on) {
    clearInterval(titleFlash); titleFlash = null; document.title = baseTitle;
    if (!on) return;
    var t = '● ' + T('here');
    titleFlash = setInterval(function () { document.title = document.title === baseTitle ? t : baseTitle; }, 1200);
  }

  function newPc() {
    closePc();
    pc = new RTCPeerConnection({ iceServers: ice });
    var a = stream && stream.getAudioTracks()[0], v = outVideo(), out = new MediaStream([a, v].filter(Boolean));
    out.getTracks().forEach(function (t) { pc.addTrack(t, out); });
    // Receive picture and sound even when this side has no camera.
    if (!v) pc.addTransceiver('video', { direction: 'recvonly' });
    if (!a) pc.addTransceiver('audio', { direction: 'recvonly' });
    if (lawyer) { setChan(pc.createDataChannel('chat')); setState(pc.createDataChannel('state')); }
    else pc.ondatachannel = function (e) { if (e.channel.label === 'state') setState(e.channel); else setChan(e.channel); };
    pc.ontrack = function (e) {
      remote.srcObject = e.streams[0] || new MediaStream([e.track]); setVideo(true);
      var p = remote.play(); if (p && p.catch) p.catch(function (x) { if (x && x.name === 'NotAllowedError') btn('sound').hidden = false; });
    };
    pc.onicecandidate = function (e) { if (e.candidate) send('ice', { sid: sid, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
    pc.onconnectionstatechange = function () {
      var st = pc && pc.connectionState;
      if (st === 'connected') {
        peerLeft = false; declined = false; tries = 0; clearTimeout(failTimer); clearTimeout(healTimer); healTimer = null;
        say(T('on')); waitEl.hidden = true; retryRow.hidden = true; startTimer(); startStats(); flashTitle(false);
      } else if (st === 'failed') { wait(T(tick ? 'lost' : 'connecting')); heal(500); }
      else if (st === 'disconnected') { wait(T('lost')); heal(3000); }   // often comes back by itself within a few seconds
    };
    clearTimeout(failTimer);
    failTimer = setTimeout(function () { if (pc && pc.connectionState !== 'connected') heal(0); }, 20000);
    return pc;
  }

  // The line dropped or never came up: try again, and keep trying while the person is in the room, less and less often.
  // After three tries the words say what else to do. The client waits a little longer, so both do not start over at once.
  function heal(ms) {
    if (over || !joined || healTimer) return;
    healTimer = setTimeout(function () {
      healTimer = null;
      if (over || !joined || !pc || pc.connectionState === 'connected') return;
      if (pollFails > 2) { wait(T('offline')); healTimer = setTimeout(function () { healTimer = null; heal(0); }, 3000); return; }
      if (!peerWasHere) wait(T('left')); else tries++;
      if (peerWasHere && tries > 3) wait(T('failed'), true); else if (peerWasHere && waitEl.hidden) wait(T('lost'));
      if (peerWasHere) {   // with nobody on the other side there is nothing to connect to: their "hello" starts it
        if (lawyer) offer(tries < 3 && !!pc.remoteDescription); else send('hello');
      }
      clearTimeout(failTimer);
      failTimer = setTimeout(function () { if (pc && pc.connectionState !== 'connected') heal(0); }, Math.min(8000 + 4000 * tries, 30000));
    }, ms + (lawyer ? 0 : 4000));
  }
  // A fresh connection now: after "try again", or with a camera that was allowed late
  function renew() {
    if (over || !joined) return;
    clearTimeout(healTimer); healTimer = null;
    if (!peerWasHere) return;
    if (lawyer) offer(false); else send('hello');
  }

  // Every attempt has its own id (sid) and every offer in it a number (n): answers and candidates from an older one are ignored.
  function offer(restart) {
    if (!pc || !restart) { newPc(); sid = Math.random().toString(36).slice(2); offerNo = 0; }
    wait(T(tries ? 'lost' : 'connecting'), tries > 3); if (tries > 3) say(T('failed'));
    var mine = pc, n = ++offerNo;
    return pc.createOffer(restart ? { iceRestart: true } : undefined)
      .then(function (o) { return mine.setLocalDescription(o); })
      .then(function () { if (mine === pc) send('offer', { sid: sid, n: n, d: pc.localDescription }); })
      .catch(function () { if (mine === pc) heal(1000); });
  }

  function flush() {
    var list = pending; pending = [];
    list.forEach(function (c) { pc.addIceCandidate(c).catch(function () {}); });
  }

  function handle(sig) {
    var body = null; try { body = sig.body ? JSON.parse(sig.body) : null; } catch (e) { body = null; }
    if (sig.kind === 'hello') {
      // The lawyer's browser starts every connection; the client's answers a lawyer's hello with its own.
      peerWasHere = true; peerLeft = false;
      if (lawyer) offer(false); else { closePc(); send('hello'); wait(T(tries ? 'lost' : 'connecting')); }
    } else if (sig.kind === 'offer' && !lawyer && body && body.d) {
      // A restart of the same attempt keeps the connection; a new attempt starts a fresh one.
      if (!pc || body.sid !== sid) { newPc(); sid = body.sid; if (early && early.sid === sid) pending = early.list; early = null; wait(T(tries ? 'lost' : 'connecting')); }
      var mine = pc;
      pc.setRemoteDescription(body.d)
        .then(function () { flush(); return mine.createAnswer(); })
        .then(function (a) { return mine.setLocalDescription(a); })
        .then(function () { if (mine === pc) send('answer', { sid: sid, n: body.n, d: pc.localDescription }); })
        .catch(function () { if (mine === pc) heal(1000); });
    } else if (sig.kind === 'answer' && lawyer && pc && body && body.sid === sid && body.n === offerNo && pc.signalingState === 'have-local-offer') {
      pc.setRemoteDescription(body.d).then(flush).catch(function () {});
    } else if (sig.kind === 'ice' && body && body.c && body.sid === sid) {
      if (pc && pc.remoteDescription) pc.addIceCandidate(body.c).catch(function () {});
      else pending.push(body.c);
    } else if (sig.kind === 'ice' && body && body.c && body.sid && !lawyer) {
      // A candidate can overtake its own offer on the way: kept until that offer arrives
      if (!early || early.sid !== body.sid) early = { sid: body.sid, list: [] };
      early.list.push(body.c);
    } else if (sig.kind === 'bye') {
      closePc(); tries = 0;
      if (body && body.end) closed(); else { peerLeft = true; wait(T('left')); }
    }
  }

  var polled = null;
  function poll() {   // one at a time: two at once would read the same setup messages twice
    if (!polled) polled = check().then(function () { polled = null; });
    return polled;
  }
  function check() {
    return timed(url + '/s?after=' + after, { cache: 'no-store' }, 8000)
      .then(function (r) {
        // The session ended meanwhile: sign in and come back to this same room
        if (r.redirected && new URL(r.url).pathname === '/ingresar') { ending = true; location.assign('/ingresar?next=' + encodeURIComponent(location.pathname)); return null; }
        if (!r.ok) throw r;
        return r.json();
      })
      .then(function (j) {
        if (!j || over) return;
        if (pollFails > 2 && !joined) say(T('ready'));
        pollFails = 0;
        if (j.ended) { closed(); return; }
        // Before joining, only who is there matters; setup messages are read once in the call.
        declined = !!j.declined;
        if (j.peer && !peerWasHere && (document.hidden || !joined)) flashTitle(true);
        if (!j.peer) flashTitle(false);
        if (!joined) { if (j.peer !== peerWasHere) say(j.peer ? T('here') : T('ready')); else if (declined) say(T('busy')); peerWasHere = j.peer; return; }
        var first = after < 0;
        after = j.last;
        if (first && joined) send('hello');
        (j.signals || []).forEach(handle);
        if (!pc && !over) wait(peerLeft ? T('left') : j.peer ? T('here') : declined ? T('busy') : T('wait'));
        peerWasHere = j.peer;
      })
      .catch(function () {
        // The picture goes straight between the two devices: only without it does losing the site matter
        pollFails++;
        if (pollFails > 2 && !over && !(pc && pc.connectionState === 'connected')) { say(T('offline')); if (joined) waitEl.hidden = false; }
      });
  }

  function loop() { if (over) return; polling = setTimeout(function () { poll().then(function () { if (polling) loop(); }); }, joined ? 1000 : 3000); }

  // A phone that dims its screen while waiting would drop the call
  function awake() {
    if (!joined || document.hidden || !navigator.wakeLock) return;
    navigator.wakeLock.request('screen').then(function (l) { if (over) l.release(); else lock = l; }).catch(function () {});
  }

  function join() {
    joined = true; awake();
    btn('join').hidden = true; btn('hang').hidden = false;
    var next = ['mic', 'cam', 'hang'].map(btn).filter(function (b) { return !b.hidden; })[0]; next.focus({ preventScroll: true });
    if (navigator.mediaDevices.getDisplayMedia && !phone) btn('share').hidden = false;
    btn('full').hidden = !(stage.requestFullscreen || stage.webkitRequestFullscreen || remote.webkitEnterFullscreen);
    btn('pip').hidden = !(document.pictureInPictureEnabled && remote.requestPictureInPicture);
    root.classList.add('is-in'); document.body.classList.add('in-call');
    say(T('wait'));
    root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    after = -1;
    clearTimeout(polling); polling = null;
    (polled || Promise.resolve()).then(poll).then(loop);
  }

  // Ended by the firm, or found ended: everything off, and the way back in sight
  function closed() { closePc(); wait(T('closed')); stop(); }

  function stop() {
    var hadFocus = root.contains(document.activeElement);
    clearTimeout(polling); polling = null; joined = false; over = true;
    clearTimeout(healTimer); clearTimeout(failTimer);
    if (lock) { lock.release().catch(function () {}); lock = null; }
    retryRow.hidden = true; device(''); btn('sound').hidden = true;
    if (stream) stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
    if (sharing) sharing.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
    sharing = null;
    ['join', 'hang', 'share', 'mic', 'cam', 'flip', 'full', 'pip', 'chat'].forEach(function (a) { btn(a).hidden = true; });
    chatBox.hidden = true; flashTitle(false);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    if (document.pictureInPictureElement) document.exitPictureInPicture().catch(function () {});
    root.classList.remove('is-in'); document.body.classList.remove('in-call'); root.classList.add('is-over');
    afterEl.hidden = false;
    if (hadFocus) afterEl.querySelector('a').focus({ preventScroll: true });
  }

  // The lawyer's "Colgar" ends the call for both, like a phone, and notes how long it lasted in the case history.
  // The client's only leaves: the lawyer may still be there, and the client can come back.
  function hang() {
    var secs = talkedSecs(); closePc();
    if (lawyer) {
      var data = new URLSearchParams(); data.set('_csrf', csrf); data.set('secs', String(secs)); data.set('ajax', '1');
      var finish = function (n) {   // on a bad line, again: otherwise the client's pages keep ringing for a call that is over
        timed(url + '/terminar', { method: 'POST', body: data, keepalive: true }, 8000).then(function (r) { if (!r.ok) throw r; })
          .catch(function () { if (n < 6) setTimeout(function () { finish(n + 1); }, 1500 * (n + 1)); });
      };
      finish(0);
    } else { send('bye'); btn('again').hidden = false; }
    wait(T('ended')); stop();
  }

  // The words say what a tap does now; the colour says it is not in its usual state
  function setLabel(b, text, off) { b.querySelector('span').textContent = text; b.classList.toggle('is-off', !!off); }

  // Put this picture on the line in place of the one going out; without one (no camera), connect again with it
  function swapVideoTrack(track) {
    if (!pc) return;
    var out = pc.getSenders().filter(function (s) { return s.track && s.track.kind === 'video'; });
    if (track && !out.length) return renew();
    out.forEach(function (s) { s.replaceTrack(track).catch(function () {}); });
  }
  function endShare() {
    if (!sharing) return;
    var s = sharing; sharing = null;
    s.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
    var cam = stream && stream.getVideoTracks()[0];
    swapVideoTrack(cam || null); self.srcObject = stream; root.classList.toggle('cam-off', !camOn);
    root.classList.toggle('no-cam', !cam); root.classList.remove('is-sharing');
    setLabel(btn('share'), T('share'), false); tellPeer();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'join') join();
    else if (act === 'media') media();
    else if (act === 'retry') { tries = 1; wait(T('connecting')); renew(); poll(); }
    else if (act === 'again') location.reload();
    else if (act === 'sound') { b.hidden = true; remote.play().catch(function () {}); }
    else if (act === 'chat') {
      chatBox.hidden = !chatBox.hidden; b.setAttribute('aria-expanded', chatBox.hidden ? 'false' : 'true');
      if (!chatBox.hidden) { unread = 0; b.querySelector('b').textContent = ''; b.classList.remove('has-unread'); chatForm.querySelector('input').focus(); }
    } else if (act === 'full') {
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (stage.requestFullscreen) stage.requestFullscreen().catch(function () {});
      else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
      else if (remote.webkitEnterFullscreen) remote.webkitEnterFullscreen();
    } else if (act === 'pip') {
      if (document.pictureInPictureElement) document.exitPictureInPicture().catch(function () {});
      else if (root.classList.contains('has-remote')) remote.requestPictureInPicture().catch(function () {});
    }
    else if (act === 'hang') hang();
    else if (act === 'mic' && stream) {
      micOn = !micOn; stream.getAudioTracks().forEach(function (t) { t.enabled = micOn; });
      setLabel(b, micOn ? T('mic-on') : T('mic-off'), !micOn); tellPeer();
    } else if (act === 'cam' && stream) {
      camOn = !camOn; stream.getVideoTracks().forEach(function (t) { t.enabled = camOn; });
      root.classList.toggle('cam-off', !camOn && !sharing);
      setLabel(b, camOn ? T('cam-on') : T('cam-off'), !camOn); tellPeer();
    } else if (act === 'flip' && stream) {
      // Many phones open only one camera at a time: the first is let go before the other is asked for
      var turn = function (to) {
        return navigator.mediaDevices.getUserMedia({ video: { facingMode: to } }).then(function (s) {
          var nt = s.getVideoTracks()[0];
          if (over) { nt.stop(); return; }
          facing = to; nt.enabled = camOn; stream.addTrack(nt); nt.onended = function () { if (!over) device(T('lostcam')); };
          if (!sharing) { self.srcObject = stream; swapVideoTrack(nt); }
          root.classList.toggle('self-back', facing === 'environment'); tellPeer();
        });
      };
      var was = facing;
      b.disabled = true;
      stream.getVideoTracks().forEach(function (t) { t.onended = null; stream.removeTrack(t); t.stop(); });
      turn(was === 'user' ? 'environment' : 'user').catch(function () { return turn(was); })
        .catch(function () { device(T('lostcam')); }).then(function () { b.disabled = false; });
    } else if (act === 'share') {
      if (sharing) endShare();
      else {
        navigator.mediaDevices.getDisplayMedia({ video: true }).then(function (s) {
          if (over) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
          sharing = s;
          var st = s.getVideoTracks()[0];
          st.onended = endShare;   // stopped from the browser's own bar
          root.classList.remove('no-cam', 'cam-off'); root.classList.add('is-sharing');
          swapVideoTrack(st); self.srcObject = s; setLabel(b, T('unshare'), true); tellPeer();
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
  // Brought back by the browser's Back button: the camera and the line are gone, so start clean
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  // An accidental tap on a link or a reload in the middle of a call is asked about first
  addEventListener('beforeunload', function (e) { if (joined && !ending && pc && pc.connectionState === 'connected') { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('submit', function () { ending = true; });
  // Back from another app, or from one network to another: look at once instead of at the next turn
  function look() {
    if (over) return;
    awake(); poll();
    if (joined && pc && /failed|disconnected/.test(pc.connectionState)) { clearTimeout(healTimer); healTimer = null; heal(0); }
    if (remote.srcObject && remote.paused) remote.play().catch(function () { btn('sound').hidden = false; });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) look(); });
  addEventListener('online', look);

  media();
  // Before joining, a slower check tells the person whether the other side is already there.
  poll().then(loop);
})();
