// UX agent 3: message thread on the case pages
(function () {
  var list = document.querySelector('[data-thread]');
  if (!list) return;

  // A long conversation scrolls inside its own box and opens on the newest message, so the reply box stays close.
  var LONG = 7, hint = null;
  var nearEnd = function () { return list.scrollHeight - list.scrollTop - list.clientHeight < 140; };
  var toEnd = function () { list.scrollTop = list.scrollHeight; };
  var fit = function (stick) {
    if (list.children.length < LONG) return;
    var first = !list.classList.contains('thread-long');
    list.classList.add('thread-long');
    if (first && list.dataset.ux3Earlier) {
      hint = document.createElement('p'); hint.className = 'thread-hint'; hint.textContent = list.dataset.ux3Earlier;
      list.before(hint);
    }
    if (first || stick) toEnd();
  };
  fit(true);
  if (window.MutationObserver) {
    var wasNear = true;
    list.addEventListener('scroll', function () { wasNear = nearEnd(); }, { passive: true });
    new MutationObserver(function () { var mine = list.lastElementChild && list.lastElementChild.classList.contains('msg-mine'); fit(wasNear || mine); }).observe(list, { childList: true });
  }

  // Count down only when the limit is near
  var box = document.querySelector('#msg-body[data-ux3-count]'), out = document.getElementById('msg-count');
  if (box && out) {
    var max = Number(box.getAttribute('maxlength')) || 5000;
    box.addEventListener('input', function () {
      var left = max - box.value.length;
      out.hidden = left > 500;
      out.classList.toggle('is-low', left <= 50);
      if (left <= 500) out.textContent = box.dataset.ux3Count.replace('{n}', left);
    });
  }
})();
