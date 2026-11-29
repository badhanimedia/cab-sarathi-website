(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setOpen(false); });
  }

  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var panels = document.querySelectorAll('.hiw');
  var timers = [];

  function showStep(panel, btn) {
    var img = panel.querySelector('.device-screen img');
    var hl = panel.querySelector('.hiw-hl');
    panel.querySelectorAll('.hiw-step').forEach(function (b) {
      if (b === btn) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    var r = btn.dataset.hl.split(',');
    var place = function () {
      hl.style.setProperty('--t', r[0] + '%');
      hl.style.setProperty('--l', r[1] + '%');
      hl.style.setProperty('--w', r[2] + '%');
      hl.style.setProperty('--h', r[3] + '%');
    };
    if (img.getAttribute('src') === btn.dataset.shot) { place(); return; }
    img.classList.add('is-fading');
    setTimeout(function () {
      img.src = btn.dataset.shot;
      place();
      img.classList.remove('is-fading');
    }, reduceMotion ? 0 : 250);
  }

  panels.forEach(function (panel, i) {
    var steps = Array.prototype.slice.call(panel.querySelectorAll('.hiw-step'));
    steps.forEach(function (b) { var im = new Image(); im.src = b.dataset.shot; });
    var stopAuto = function () { clearInterval(timers[i]); timers[i] = null; };
    steps.forEach(function (b) {
      b.addEventListener('click', function () { stopAuto(); showStep(panel, b); });
    });
    if (!reduceMotion) {
      timers[i] = setInterval(function () {
        if (panel.hidden) return;
        var cur = steps.findIndex(function (b) { return b.hasAttribute('aria-current'); });
        showStep(panel, steps[(cur + 1) % steps.length]);
      }, 4500);
    }
  });

  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    });
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('cf-status');
    var submit = form.querySelector('button[type="submit"]');
    var label = submit.textContent;
    var show = function (text, ok) {
      status.textContent = text;
      status.hidden = false;
      status.classList.toggle('is-ok', ok);
      status.classList.toggle('is-error', !ok);
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      var phone = String(d.get('phone') || '').trim();
      var email = String(d.get('email') || '').trim();
      if (!phone && !email) {
        show('Please give a mobile number or an email so we can reply.', false);
        form.querySelector('#cf-phone').focus();
        return;
      }
      var message = String(d.get('message') || '').trim();
      if (form.dataset.topic) {
        message = 'Please delete my Cab Sarathi account.' + (message ? ' Reason: ' + message : '');
      }
      var body = {
        name: d.get('name'), phone: phone, email: email, role: d.get('role'),
        topic: form.dataset.topic || d.get('topic'), message: message, website: d.get('website')
      };
      submit.disabled = true;
      submit.textContent = 'Sending…';
      fetch(form.dataset.api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept-Language': 'en' },
        body: JSON.stringify(body)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (json) { return { ok: res.ok, json: json }; });
        })
        .then(function (r) {
          if (r.ok) {
            form.reset();
            show(form.dataset.ok || 'Thank you. We got your message and will get back to you soon.', true);
          } else {
            show(r.json.message || 'Something went wrong. Please try again.', false);
          }
        })
        .catch(function () {
          show('Could not send right now. Please check your internet or email support@cabsarathi.in.', false);
        })
        .then(function () {
          submit.disabled = false;
          submit.textContent = label;
        });
    });
  }
})();
