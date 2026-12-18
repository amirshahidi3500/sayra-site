(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Theme Toggle (Dark Observatory / Sea Daylight Chart) ---------------- */
  var theme = 'dark';
  try { theme = localStorage.getItem('sayra_site_theme') || 'dark'; } catch (e) {}
  function applyTheme(next) {
    theme = next === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('sayra_site_theme', theme); } catch (e) {}
    var b = $('themeBtn');
    if (b) {
      b.setAttribute('aria-label', theme === 'dark' ? 'تغییر به تم روز دریایی' : 'تغییر به تم شب اقیانوسی');
      b.innerHTML = theme === 'dark'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }
  applyTheme(theme);
  if ($('themeBtn')) $('themeBtn').onclick = function () { applyTheme(theme === 'dark' ? 'light' : 'dark'); };

  /* ---------------- Mobile Navigation Drawer ---------------- */
  var drawer = $('mobDrawer');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', !!open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if ($('mobMenuBtn')) $('mobMenuBtn').onclick = function () { setDrawer(!drawer.classList.contains('open')); };
  if (drawer) {
    drawer.onclick = function (e) {
      if (e.target === drawer || (e.target.tagName === 'A')) setDrawer(false);
    };
  }

  /* ---------------- Hero Dynamic Bathymetric Ocean Canvas ---------------- */
  var cv = $('cv');
  if (cv && !REDUCED) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, pts = [], t = 0, mx = 0.5, my = 0.5, rafId = 0;
    function resizeCanvas() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.offsetWidth || window.innerWidth;
      H = cv.offsetHeight || window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      for (var i = 0; i < 42; i++) {
        pts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.9 + 0.6,
          vy: Math.random() * 0.35 + 0.12,
          vx: (Math.random() - 0.5) * 0.15
        });
      }
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / Math.max(window.innerWidth, 1);
      my = e.clientY / Math.max(window.innerHeight, 1);
    }, { passive: true });

    function tickOcean() {
      if (!document.hidden && window.scrollY < H + 200) {
        t += 0.011;
        ctx.clearRect(0, 0, W, H);
        var isLight = theme === 'light';
        pts.forEach(function (p) {
          p.y -= p.vy;
          p.x += p.vx + (mx - 0.5) * 0.18;
          if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
          ctx.fillStyle = isLight ? 'rgba(12, 143, 135, 0.22)' : 'rgba(120, 226, 255, 0.30)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
        for (var k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(0, H);
          var baseY = H * (0.72 + k * 0.065) + (my - 0.5) * (4 + k * 3);
          for (var i = 0; i <= W; i += 24) {
            var yOff = Math.sin(i * 0.0055 + t * (0.9 + k * 0.25) + k * 1.1) * (14 + k * 5);
            ctx.lineTo(i, baseY + yOff);
          }
          ctx.lineTo(W, H);
          ctx.closePath();
          ctx.fillStyle = isLight
            ? 'rgba(18, ' + (110 + k * 16) + ', ' + (150 + k * 14) + ', ' + (0.08 + k * 0.04) + ')'
            : 'rgba(' + (7 + k * 6) + ', ' + (48 + k * 20) + ', ' + (88 + k * 18) + ', ' + (0.20 + k * 0.07) + ')';
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(tickOcean);
    }
    rafId = requestAnimationFrame(tickOcean);
  }

  /* ---------------- Interactive Buoy Vessel Cross-Section Hotspots ---------------- */
  var PARTS = {
    solar: { title: 'پنل خورشیدی و تغذیه لیتیومی', desc: 'پک ۶ تا ۸ ولت + شارژ خورشیدی مداوم و قطع ایمن زیر ۵٫۸ ولت' },
    gps:   { title: 'موقعیت‌یاب دقیق GPS', desc: 'ثبت مختصات با دقت ۲ تا ۵ متر، سرعت رانش و تعداد ماهواره‌ها' },
    gsm:   { title: 'مودم GSM/SMS و وای‌فای محلی', desc: 'ارسال چندسیم‌کارته پیامک حتی بدون آنتن اینترنت + وای‌فای 192.168.4.1' },
    mpu:   { title: 'ژیروسکوپ MPU-9250 و افق مصنوعی', desc: 'اندازه‌گیری دقیق زاویه رول، پیچ و یاو بویه روی امواج دریا' },
    ip68:  { title: 'بدنه آب‌بند IP68 و تشخیص نشتی', desc: 'مقاوم در برابر شوری و UV همراه با سنسور نشتی آب و آژیر اضطراری' }
  };
  function selectPart(key) {
    var d = PARTS[key];
    if (!d) return;
    if ($('vesselReadTitle')) $('vesselReadTitle').textContent = d.title;
    if ($('vesselReadDesc')) $('vesselReadDesc').textContent = d.desc;
    [].forEach.call(document.querySelectorAll('[data-part]'), function (el) {
      el.classList.toggle('active', el.getAttribute('data-part') === key);
    });
  }
  [].forEach.call(document.querySelectorAll('[data-part]'), function (el) {
    el.addEventListener('click', function () { selectPart(this.getAttribute('data-part')); });
    el.addEventListener('mouseenter', function () { selectPart(this.getAttribute('data-part')); });
  });
  var vesselStage = $('vesselStage'), buoyHull = $('buoyHull');
  if (vesselStage && buoyHull && !REDUCED) {
    vesselStage.addEventListener('pointermove', function (e) {
      var r = vesselStage.getBoundingClientRect();
      var dx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      var dy = ((e.clientY - r.top) / r.height - 0.5) * 2;
      buoyHull.style.marginTop = Math.round(dy * 5) + 'px';
      buoyHull.style.marginLeft = Math.round(dx * 5) + 'px';
    }, { passive: true });
    vesselStage.addEventListener('pointerleave', function () {
      buoyHull.style.marginTop = '0px';
      buoyHull.style.marginLeft = '0px';
    }, { passive: true });
  }

  /* Subtle Live Hero Telemetry Ticker */
  var tickStep = 0;
  setInterval(function () {
    tickStep++;
    var volts = ['7.52 V (76%)', '7.51 V (76%)', '7.54 V (77%)'];
    var coords = ['28.9712° N, 50.8361° E', '28.9714° N, 50.8363° E', '28.9711° N, 50.8360° E'];
    var sigs = ['9 SAT · RSSI -71', '10 SAT · RSSI -69', '9 SAT · RSSI -70'];
    if ($('tkBat')) $('tkBat').textContent = volts[tickStep % volts.length];
    if ($('tkLatLon')) $('tkLatLon').textContent = coords[tickStep % coords.length];
    if ($('tkSig')) $('tkSig').textContent = sigs[tickStep % sigs.length];
  }, 3600);

  /* ---------------- Signal Flow 4-Step Pipeline ---------------- */
  var PIPE = [
    { lbl: 'گام ۱ · جمع‌آوری داده توسط سنسورها:', pkt: 'SENS → V=7.52V | LAT=28.9712 LON=50.8361 | TI=31.4°C | R=-4.2° P=+2.8°' },
    { lbl: 'گام ۲ · مخابره مقاوم SMS / Wi-Fi / ابر:', pkt: 'RAYKA:TEL,ID=SB-101,V=7.52,SOC=76,TI=31.4,RH=58,SAT=9,LEAK=0' },
    { lbl: 'گام ۳ · پردازش و همگام‌سازی خودکار سرور:', pkt: 'SYNC OK · Cloud + Offline Cache Merged (Last-Write-Wins, Dedup)' },
    { lbl: 'گام ۴ · نمایش روی اندروید، iPhone PWA و ویندوز:', pkt: 'DASHBOARD LIVE · Map Routed · Attitude Horizon Active · Alerts Armed' }
  ];
  function setPipeStep(idx) {
    var d = PIPE[idx] || PIPE[0];
    if ($('pipeLbl')) $('pipeLbl').textContent = d.lbl;
    if ($('pipeCode')) $('pipeCode').textContent = d.pkt;
    [].forEach.call(document.querySelectorAll('.pipe-step'), function (el, i) {
      el.classList.toggle('active', i === idx);
    });
  }
  [].forEach.call(document.querySelectorAll('.pipe-step'), function (el, i) {
    el.addEventListener('click', function () { setPipeStep(i); });
  });

  /* ---------------- Multi-Platform Live Device Switcher in #app ---------------- */
  var PLAT = {
    android: {
      shell: 'phone-shell',
      title: 'SAYRA App 2.6 (Android v5.5)',
      cap: 'نسخهٔ بومی اندروید با دریافت و پردازش خودکار پیامک در پس‌زمینه و هشدار اضطراری ۲۰ ثانیه‌ای.',
      rows: [
        ['وضعیت سیستم', 'آنلاین · سرویس SMS فعال', 'aq'],
        ['باتری بویه ۰۱', '7.52 V · 76% · ایمن', 'gr'],
        ['افق مصنوعی', 'Roll -4.2° · Pitch +2.8°', ''],
        ['آنتن و GPS', '9 SAT · آخرین بسته ۲ث پیش', '']
      ]
    },
    iphone: {
      shell: 'phone-shell',
      title: 'SAYRA iPhone PWA (rayka-dashboard)',
      cap: 'وب‌اپلیکیشن اختصاصی Safari آیفون با پشتیبانی شورت‌کات SAYRA-SMS، گواهی محلی و Web Push.',
      rows: [
        ['حالت اتصال', 'Safari PWA + SAYRA-SMS', 'aq'],
        ['باتری بویه ۰۱', '7.52 V · 76% · 14 چرخه', 'gr'],
        ['وای‌فای مستقیم', '192.168.4.1 HTTPS (.mobileconfig)', ''],
        ['مسیریابی جاده‌ای', 'OSRM فعال روی نقشه زنده', '']
      ]
    },
    windows: {
      shell: 'win-shell',
      title: 'SAYRA Windows PWA (sayra-windows-pwa)',
      cap: 'داشبورد ۲۴ ستونهٔ ویندوز و لپ‌تاپ با اتصال مستقیم به بویه، هات‌اسپات گوشی گیرنده و خروجی اکسل.',
      rows: [
        ['چیدمان دسکتاپ', 'Desktop Bento 24-Col + Excel', 'aq'],
        ['اتصال آفلاین', 'نزدیک بویه (.crt) یا هات‌اسپات', 'gr'],
        ['افق مصنوعی & باتری', '۵۰/۵۰ متقارن + MPU-9250 زنده', ''],
        ['کلید سرور و وب‌هوک', 'محافظت‌شده با رمز امنیتی', '']
      ]
    }
  };
  function switchPlatformPreview(key) {
    var p = PLAT[key] || PLAT.android;
    var fr = $('devFrame');
    if (fr) {
      fr.classList.remove('phone-shell', 'win-shell');
      fr.classList.add(p.shell);
    }
    if ($('devTitle')) $('devTitle').textContent = p.title;
    if ($('devCap')) $('devCap').textContent = p.cap;
    if ($('devStatsGrid')) {
      $('devStatsGrid').innerHTML = p.rows.map(function (r) {
        return '<div class="dev-tile"><small>' + r[0] + '</small><b class="' + r[2] + '">' + r[1] + '</b></div>';
      }).join('');
    }
    [].forEach.call(document.querySelectorAll('#platTabs button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-plat') === key);
    });
  }
  [].forEach.call(document.querySelectorAll('#platTabs button'), function (b) {
    b.addEventListener('click', function () { switchPlatformPreview(this.getAttribute('data-plat')); });
  });
  switchPlatformPreview('android');

  /* ---------------- Scroll Progress Bar, Active Nav & Reveal + Counters ---------------- */
  var scrollBar = $('scrollBar'), bandImg = $('bimg'), navLinks = [].slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var target = +el.dataset.n || 0;
    if (REDUCED) { el.textContent = String(target); return; }
    var cur = 0, step = Math.max(1, target / 38);
    var tm = setInterval(function () {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(tm); }
      el.textContent = String(Math.round(cur));
    }, 26);
  }
  function reveal(el) {
    if (el.classList.contains('on')) return;
    el.classList.add('on');
    if (el.querySelectorAll) el.querySelectorAll('[data-n]').forEach(countUp);
    if (window._sayraIO) window._sayraIO.unobserve(el);
  }
  if ('IntersectionObserver' in window) {
    window._sayraIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) reveal(en.target); });
    }, { threshold: 0.05, rootMargin: '0px 0px -4% 0px' });
    rvs.forEach(function (el) { window._sayraIO.observe(el); });
  }
  function onScroll() {
    var docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    var pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
    if (scrollBar) scrollBar.style.width = pct.toFixed(1) + '%';
    if (bandImg && !REDUCED) {
      var br = bandImg.parentNode.getBoundingClientRect();
      if (br.bottom > 0 && br.top < window.innerHeight) {
        bandImg.style.transform = 'translateY(' + Math.round(br.top * 0.16) + 'px)';
      }
    }
    rvs.forEach(function (el) {
      if (!el.classList.contains('on') && el.getBoundingClientRect().top < window.innerHeight * 0.96) reveal(el);
    });
    var activeHref = '';
    navLinks.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec && sec.getBoundingClientRect().top <= 140) activeHref = a.getAttribute('href');
    });
    navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === activeHref); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
  setTimeout(function () { rvs.forEach(reveal); }, 2500);

  /* ---------------- Activation Gate (Preserved 100% from original sayra.html) ---------------- */
  var CFG = { API: '', GATE: false };
  var DEMO = {
    'SAYRA-SILVER': { plan: 'نقره‌ای', days: 365 },
    'SAYRA-GOLD': { plan: 'طلایی', days: 365 },
    'TRIAL': { plan: 'آزمایشی', days: 7 }
  };
  var resBox = $('res');
  function showOk(r) {
    var d = new Date(Date.now() + r.days * 864e5).toLocaleDateString('fa-IR');
    if (resBox) resBox.innerHTML = '<div style="color:var(--gr);font-weight:700;margin-top:8px">✓ اشتراک ' + r.plan + ' فعال شد؛ اعتبار تا ' + d + '</div>';
    if ($('dlg')) $('dlg').hidden = false;
  }
  function showErr(m) {
    if (resBox) resBox.innerHTML = '<div style="color:var(--rd);font-weight:700;margin-top:8px">' + m + '</div>';
  }
  function verifyCode(code) {
    if (resBox) resBox.textContent = 'در حال بررسی...';
    if (CFG.API) {
      fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { j.ok ? showOk(j) : showErr(j.error || 'کد معتبر نیست'); })
        .catch(function () { showErr('خطا در اتصال به سرور'); });
      return;
    }
    var r = DEMO[String(code || '').toUpperCase()];
    r ? showOk(r) : showErr('کد معتبر نیست');
  }
  if ($('vb')) $('vb').onclick = function () { var v = $('lic').value.trim(); v ? verifyCode(v) : showErr('کد را وارد کنید'); };
  if ($('tb')) $('tb').onclick = function () { verifyCode('TRIAL'); };
  if (CFG.GATE && $('dlg') && $('gate')) { $('dlg').hidden = true; $('gate').hidden = false; }

  /* ---------------- Gallery Lightbox ---------------- */
  var lb = $('lb');
  if (lb) {
    [].forEach.call(document.querySelectorAll('.gal figure img'), function (im) {
      im.parentNode.addEventListener('click', function () {
        lb.querySelector('img').src = im.src;
        lb.querySelector('img').alt = im.alt || '';
        lb.classList.add('on');
      });
    });
    lb.onclick = function () { lb.classList.remove('on'); };
  }

  /* ---------------- Interactive 3-Platform Install Tutorial Modal ---------------- */
  var G = 'fill="#2be0cb"';
  function miniFrame(inner, isLaptop) {
    if (isLaptop) {
      return '<svg viewBox="0 0 160 110"><rect x="14" y="6" width="132" height="82" rx="10" fill="#061320" stroke="#2f526f" stroke-width="3"/><rect x="24" y="16" width="112" height="10" rx="4" fill="#12283b"/>' + inner + '<rect x="4" y="90" width="152" height="8" rx="4" fill="#234059"/></svg>';
    }
    return '<svg viewBox="0 0 120 200"><rect x="6" y="4" width="108" height="192" rx="16" fill="#061320" stroke="#2b4a63" stroke-width="3"/><rect x="16" y="22" width="88" height="9" rx="4" fill="#12283b"/><rect x="16" y="40" width="88" height="56" rx="8" fill="#0f3a52"/>' + inner + '</svg>';
  }
  function rowBox(y, hl, txt) {
    return '<rect x="14" y="' + y + '" width="92" height="20" rx="6" fill="' + (hl ? '#2be0cb' : '#12283b') + '"/><text x="60" y="' + (y + 13) + '" text-anchor="middle" font-size="8" fill="' + (hl ? '#021018' : '#8fa9bf') + '">' + txt + '</text>';
  }
  var PW_TUTORIALS = {
    ios: {
      ctaLabel: 'ورود به نسخه آیفون PWA (rayka-dashboard) ←',
      href: 'https://amirshahidi3500.github.io/rayka-dashboard/',
      dl: false,
      steps: [
        ['۱) باز کردن در Safari', 'لینک PWA آیفون را در مرورگر Safari باز کنید و دکمه Share پایین صفحه را بزنید.', miniFrame('<rect x="16" y="168" width="88" height="18" rx="9" fill="#12283b"/><circle cx="60" cy="177" r="10" ' + G + ' opacity=".35"/><path d="M60 183v-12M55 175l5-5 5 5" stroke="#2be0cb" stroke-width="2" fill="none"/>')],
        ['۲) Add to Home Screen', 'در منوی کشویی، گزینه Add to Home Screen را انتخاب کنید.', miniFrame(rowBox(108, false, 'Copy') + rowBox(132, true, 'Add to Home Screen') + rowBox(156, false, 'Print'))],
        ['۳) افزودن و اجرای شورت‌کات', 'دکمه Add را بزنید؛ همچنین می‌توانید شورت‌کات SAYRA-SMS را از بخش تنظیمات نصب کنید.', miniFrame('<rect x="16" y="114" width="22" height="22" rx="6" ' + G + '/><text x="27" y="150" text-anchor="middle" font-size="7" fill="#ebf6fc">SAYRA</text>')]
      ]
    },
    win: {
      ctaLabel: 'ورود به نسخه ویندوز و لپ‌تاپ (sayra-windows-pwa) ←',
      href: 'https://amirshahidi3500.github.io/sayra-windows-pwa/',
      dl: false,
      steps: [
        ['۱) باز کردن در Chrome یا Edge', 'لینک نسخهٔ ویندوز را در مرورگر Chrome یا Microsoft Edge باز کنید.', miniFrame('<rect x="30" y="34" width="100" height="44" rx="6" fill="#0d2a40"/><circle cx="122" cy="21" r="4" ' + G + '/>', true)],
        ['۲) کلیک روی آیکون Install', 'در سمت راست نوار آدرس روی آیکون نصب (Install SAYRA Windows) کلیک کنید.', miniFrame('<rect x="52" y="36" width="56" height="32" rx="6" ' + G + '/><text x="80" y="55" text-anchor="middle" font-size="9" font-weight="bold" fill="#021018">Install</text>', true)],
        ['۳) اجرا به‌عنوان اپ ویندوز', 'سایرا با آیکون مستقل در دسکتاپ و منوی Start ویندوز باز می‌شود (وای‌فای بویه + هات‌اسپات).', miniFrame('<rect x="34" y="30" width="92" height="48" rx="6" fill="#0e3148" stroke="#2be0cb" stroke-width="1.5"/>', true)]
      ]
    },
    and: {
      ctaLabel: 'دانلود مستقیم فایل Sayra App 2.6 APK ⬇',
      href: 'sayra-app-2.6.apk',
      dl: true,
      steps: [
        ['۱) دانلود مستقیم APK', 'دکمه دانلود را بزنید تا فایل sayra-app-2.6.apk (نسخهٔ ۵.۵) ذخیره شود.', miniFrame('<rect x="26" y="114" width="68" height="24" rx="12" ' + G + '/><text x="60" y="129" text-anchor="middle" font-size="8" font-weight="bold" fill="#021018">APK 9.2 MB</text>')],
        ['۲) تایید نصب بسته', 'در صورت نیاز، گزینهٔ Install unknown apps را برای مرورگر خود مجاز کنید.', miniFrame(rowBox(120, true, 'Allow Install'))],
        ['۳) اجرای سرویس پس‌زمینه', 'دسترسی پیامک و اعلان را تایید کنید تا اپ در پس‌زمینه تله‌متری را خودکار بخواند.', miniFrame('<circle cx="60" cy="142" r="18" ' + G + ' opacity=".25"/><circle cx="60" cy="142" r="9" ' + G + '/>')]
      ]
    }
  };
  var pw = $('pw'), stBox = $('st'), pwCta = $('pwCta');
  window.openInstallModal = function (tabKey) {
    var k = PW_TUTORIALS[tabKey] ? tabKey : 'ios';
    var data = PW_TUTORIALS[k];
    if (stBox) {
      stBox.innerHTML = data.steps.map(function (s) {
        return '<div class="pw-step">' + s[2] + '<b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
      }).join('');
    }
    if (pwCta) {
      pwCta.textContent = data.ctaLabel;
      pwCta.href = data.href;
      if (data.dl) {
        pwCta.setAttribute('download', 'sayra-app-2.6.apk');
        pwCta.removeAttribute('target');
      } else {
        pwCta.removeAttribute('download');
        pwCta.setAttribute('target', '_blank');
      }
    }
    [].forEach.call(document.querySelectorAll('#pwTabs button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-t') === k);
    });
    if (pw) pw.hidden = false;
  };
  [].forEach.call(document.querySelectorAll('#pwTabs button'), function (b) {
    b.onclick = function () { window.openInstallModal(this.getAttribute('data-t')); };
  });
  if ($('pwx')) $('pwx').onclick = function () { pw.hidden = true; };
  if (pw) pw.onclick = function (e) { if (e.target === pw) pw.hidden = true; };
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (pw && !pw.hidden) pw.hidden = true;
      if (lb && lb.classList.contains('on')) lb.classList.remove('on');
      if (drawer && drawer.classList.contains('open')) setDrawer(false);
    }
  });
})();
