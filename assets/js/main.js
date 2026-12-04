/* HYOGEN LAB 408 — 縦型CM制作LP
   依存ライブラリなし。ユーザー入力は textContent でのみ表示（innerHTML 不使用）。 */
(function () {
  'use strict';

  /* ===== 公開前に設定する値 =====
     formEndpoint : フォームの送信先URL（例：Formspree・自社サーバーのPOST先）。空のままなら送信しない。
     tel / mail   : 公開する連絡先。空のままなら「公開前に掲載します」と表示。
     privacyUrl   : プライバシーポリシーのURL。空ならページ下部の簡易説明へリンク。
     acceptFiles  : 送信先が添付ファイルを受け取れる場合だけ true。
     showSetupNotes : 公開前チェック用の黄色い注意書きを表示するか。公開時は false。 */
  var CONFIG = {
    formEndpoint: '',
    tel: '093-287-4979',
    mail: 'atoriegin@gmail.com',
    privacyUrl: '',
    acceptFiles: false,
    showSetupNotes: false
  };

  var doc = document;
  var root = doc.documentElement;
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduced = function () { return !!reduceMQ.matches; };
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var yen = function (n) { return Math.round(n).toLocaleString('ja-JP') + '円'; };

  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('[LP]', e); } }

  /* ---------- setup notes & contact ---------- */
  safe(function () {
    if (CONFIG.showSetupNotes) root.classList.add('show-setup');
    var tel = $('[data-contact-tel]'), mail = $('[data-contact-mail]');
    if (tel && CONFIG.tel) {
      tel.textContent = '';
      var a = doc.createElement('a');
      a.href = 'tel:' + CONFIG.tel.replace(/[^\d+]/g, '');
      a.textContent = CONFIG.tel;
      tel.appendChild(a);
    }
    if (mail && CONFIG.mail) {
      mail.textContent = '';
      var m = doc.createElement('a');
      m.href = 'mailto:' + CONFIG.mail;
      m.textContent = CONFIG.mail;
      mail.appendChild(m);
    }
    if (CONFIG.privacyUrl) $$('[data-privacy-link]').forEach(function (a) { a.href = CONFIG.privacyUrl; });
    var y = $('#year'); if (y) y.textContent = String(new Date().getFullYear());
    var fileField = $('#f-file');
    if (fileField && !CONFIG.acceptFiles) {
      fileField.disabled = true;
      var hint = fileField.parentNode.querySelector('.hint');
      if (hint) hint.textContent = CONFIG.mail && !CONFIG.formEndpoint ? 'メモや写真は、送信ボタンを押したあとに開くメールに添付してお送りください。' : '添付ファイルの受け付けは準備中です。お問い合わせ後、メールなどでお送りいただく方法をご案内します。';
    }
  });

  /* ---------- reveal ---------- */
  safe(function () {
    var items = $$('.rv, .mark:not(.is-in)');
    if (!hasIO || reduced()) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    // 保険：万一監視が働かなくても、3秒後には全て表示
    setTimeout(function () {
      items.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
      });
    }, 3000);
  });
  if (!hasIO) safe(function () { $$('.rv').forEach(function (el) { el.classList.add('is-in'); }); });

  /* ---------- count up ---------- */
  safe(function () {
    var nums = $$('[data-count]');
    if (!hasIO || reduced()) return; // 数字はHTMLに最終値で書いてあるのでそのまま
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, to = parseInt(el.getAttribute('data-count'), 10) || 0, t0 = null, dur = 1100;
        el.setAttribute('aria-label', String(to));
        var step = function (ts) {
          if (t0 === null) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur), k = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(to * k));
          if (p < 1) requestAnimationFrame(step); else el.textContent = String(to);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { io.observe(n); });
  });

  /* ---------- video players ---------- */
  var players = [];
  function Player(box) {
    var v = $('video', box), poster = $('.poster', box), msg = $('.player-msg', box);
    var bPlay = $('[data-act="play"]', box), bMute = $('[data-act="mute"]', box);
    var loaded = false, userPaused = false, visible = false, failed = false;
    var self = this;
    this.box = box; this.video = v;

    function say(t) { msg.textContent = t; msg.classList.toggle('show', !!t); }
    function setPlayUI(playing) {
      bPlay.setAttribute('aria-label', playing ? '一時停止' : '再生');
      bPlay.querySelector('span').textContent = playing ? '一時停止' : '再生';
      bPlay.querySelector('svg').innerHTML = playing
        ? '<path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/>'
        : '<path fill="currentColor" d="M8 5v14l11-7z"/>';
    }
    function setMuteUI() {
      var on = !v.muted;
      bMute.setAttribute('aria-pressed', on ? 'true' : 'false');
      bMute.setAttribute('aria-label', on ? '音を消す' : '音を出す');
      bMute.querySelector('span').textContent = on ? '音あり' : '音なし';
      bMute.querySelector('svg').innerHTML = on
        ? '<path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
        : '<path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    }
    function load() {
      if (loaded) return;
      loaded = true;
      v.src = v.getAttribute('data-src');
      v.preload = 'metadata';
    }
    function play() {
      if (failed) return;
      load();
      var p = v.play();
      if (p && p.catch) p.catch(function (err) {
        if (err && err.name === 'NotAllowedError') { setPlayUI(false); say('再生ボタンを押すと再生します'); setTimeout(function () { say(''); }, 2500); }
      });
    }
    this.play = play;
    this.pause = function () { v.pause(); };
    this.swap = function (src, posterSrc, label) {
      var wasPlaying = !v.paused;
      v.pause();
      failed = false; say('');
      v.setAttribute('data-src', src);
      v.setAttribute('poster', posterSrc);
      poster.src = posterSrc;
      poster.alt = label + 'の冒頭';
      poster.style.display = '';
      v.setAttribute('aria-label', label);
      loaded = false;
      v.removeAttribute('src'); v.load();
      if (wasPlaying || (visible && !userPaused && !reduced())) play(); else setPlayUI(false);
    };

    v.addEventListener('playing', function () { poster.style.display = 'none'; setPlayUI(true); say(''); });
    v.addEventListener('pause', function () { setPlayUI(false); });
    v.addEventListener('ended', function () { setPlayUI(false); });
    v.addEventListener('error', function () {
      if (!v.getAttribute('src')) return;
      failed = true; poster.style.display = ''; setPlayUI(false);
      say('動画を読み込めませんでした。通信環境をご確認のうえ、ページを再読み込みしてください。');
    });
    bPlay.addEventListener('click', function () {
      if (v.paused) { userPaused = false; failed = false; say(''); players.forEach(function (o) { if (o !== self) o.pause(); }); play(); }
      else { userPaused = true; v.pause(); }
    });
    bMute.addEventListener('click', function () {
      v.muted = !v.muted; setMuteUI();
      if (!v.muted) { players.forEach(function (o) { if (o !== self) { o.video.muted = true; o.syncMute(); } }); if (v.paused) { userPaused = false; play(); } }
    });
    this.syncMute = setMuteUI;
    this.visible = function (on) {
      visible = on;
      if (on && !userPaused && !reduced()) play();
      if (!on && !v.paused) v.pause();
    };
    setPlayUI(false); setMuteUI();
  }

  safe(function () {
    $$('[data-player]').forEach(function (box) { players.push(new Player(box)); });
    if (!hasIO) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var pl = players.filter(function (p) { return p.box === e.target; })[0];
        if (pl) pl.visible(e.intersectionRatio >= 0.55);
      });
    }, { threshold: [0, 0.55] });
    players.forEach(function (p) { io.observe(p.box); });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) players.forEach(function (p) { p.pause(); }); });
  });

  /* ---------- case: before / after CM toggle ---------- */
  safe(function () {
    var btns = $$('[data-swap]');
    if (!btns.length) return;
    var box = btns[0].closest('section').querySelector('[data-player]');
    var pl = players.filter(function (p) { return p.box === box; })[0];
    var src = {
      after: { v: 'assets/media/cm-after.mp4', p: 'assets/media/poster-after.jpg', l: 'リニューアル後のCM' },
      before: { v: box.getAttribute('data-alt-src'), p: box.getAttribute('data-alt-poster'), l: '元のCM' }
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-pressed') === 'true') return;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var s = src[b.getAttribute('data-swap')];
        if (pl) pl.swap(s.v, s.p, s.l);
      });
    });
  });

  /* ---------- before/after: 2本同時再生 ---------- */
  safe(function () {
    var box = $('[data-duo]'); if (!box) return;
    var vids = $$('video', box), posters = $$('.poster', box);
    var vb = vids[0], va = vids[1];
    var bPlay = $('[data-duo-act="play"]', box), bMute = $('[data-duo-act="mute"]', box), msg = $('.duo-msg', box);
    var loaded = false, failed = false;
    var PLAY_SVG = '<path fill="currentColor" d="M8 5v14l11-7z"/>';
    var PAUSE_SVG = '<path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/>';
    function say(t) { msg.textContent = t; msg.classList.toggle('show', !!t); }
    function playing() { return !va.paused || !vb.paused; }
    function ui() {
      var on = playing();
      bPlay.querySelector('svg').innerHTML = on ? PAUSE_SVG : PLAY_SVG;
      bPlay.querySelector('span').textContent = on ? '一時停止' : '2本を同時に再生';
      bPlay.setAttribute('aria-label', on ? '2本とも一時停止' : '2本を同時に再生');
      var snd = !va.muted;
      bMute.setAttribute('aria-pressed', snd ? 'true' : 'false');
      bMute.setAttribute('aria-label', snd ? 'AFTERの音を消す' : 'AFTERの音を出す');
      bMute.querySelector('span').textContent = snd ? 'AFTERの音あり' : 'AFTERの音なし';
      bMute.querySelector('svg').innerHTML = snd
        ? '<path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
        : '<path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    }
    function load() {
      if (loaded) return; loaded = true;
      vids.forEach(function (v) { v.src = v.getAttribute('data-src'); v.preload = 'auto'; });
    }
    function pause() { va.pause(); vb.pause(); ui(); }
    function play() {
      if (failed) { failed = false; loaded = false; say(''); }
      load();
      players.forEach(function (o) { if (o.box !== box) o.pause(); });
      if (va.ended || vb.ended) { va.currentTime = 0; vb.currentTime = 0; }
      vb.currentTime = va.currentTime;
      [va, vb].forEach(function (v) {
        var p = v.play();
        if (p && p.catch) p.catch(function () { ui(); });
      });
      ui();
    }
    vids.forEach(function (v, i) {
      v.addEventListener('playing', function () { posters[i].style.display = 'none'; ui(); });
      v.addEventListener('pause', ui);
      v.addEventListener('error', function () {
        if (!v.getAttribute('src')) return;
        failed = true; pause(); posters[i].style.display = '';
        say('動画を読み込めませんでした。通信環境をご確認のうえ、もう一度お試しください。');
      });
    });
    // 再生がずれたら合わせる（BEFOREをAFTERの時刻に）
    va.addEventListener('timeupdate', function () {
      if (!vb.paused && Math.abs(vb.currentTime - va.currentTime) > 0.25 && va.currentTime < vb.duration) vb.currentTime = va.currentTime;
    });
    va.addEventListener('ended', function () { vb.pause(); ui(); });
    vb.addEventListener('ended', ui);
    bPlay.addEventListener('click', function () { if (playing()) pause(); else play(); });
    bMute.addEventListener('click', function () {
      va.muted = !va.muted;
      if (!va.muted) {
        players.forEach(function (o) { if (o.box !== box) { o.video.muted = true; o.syncMute(); } });
        if (!playing()) play();
      }
      ui();
    });
    players.push({ box: box, video: va, pause: pause, syncMute: ui, visible: function () {} });
    if (hasIO) new IntersectionObserver(function (es) {
      if (!es[es.length - 1].isIntersecting && playing()) pause();
    }, { threshold: 0 }).observe(box);
    ui();
  });

  /* ---------- before/after sliders ---------- */
  safe(function () {
    $$('[data-slider]').forEach(function (sl) {
      var r = $('input[type=range]', sl);
      var set = function () {
        var v = Math.max(0, Math.min(100, Number(r.value) || 0));
        sl.style.setProperty('--pos', v + '%');
        r.setAttribute('aria-valuetext', '元のCM ' + v + '％、リニューアル後 ' + (100 - v) + '％');
      };
      r.addEventListener('input', set);
      set();
    });
  });

  /* ---------- tabs (WAI-ARIA tabs pattern) ---------- */
  safe(function () {
    var list = $('.ba-tabs'); if (!list) return;
    var tabs = $$('[role=tab]', list);
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var p = doc.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (k === 'Home') n = tabs[0];
        else if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- payback simulator ---------- */
  var Sim = {
    // 純粋関数：テストでも使う
    calc: function (cost, profit, extra, months) {
      var errs = {};
      var chk = function (key, v, min, label, max) {
        if (v === '' || v === null || v === undefined || isNaN(v)) { errs[key] = label + 'を数字で入力してください。'; return; }
        if (!isFinite(v)) { errs[key] = label + 'の数字が大きすぎます。'; return; }
        if (v < min) { errs[key] = min === 0 ? label + 'は0以上で入力してください。' : label + 'は' + min + '以上で入力してください。'; return; }
        if (max !== undefined && v > max) errs[key] = label + 'は' + max + '以下で入力してください。';
      };
      chk('cost', cost, 0, 'CM制作費', 1e10);
      chk('profit', profit, 1, '1人あたりの利益', 1e9);
      chk('extra', extra, 0, '追加費用', 1e10);
      chk('months', months, 1, '回収したい期間', 60);
      if (!errs.months && Math.floor(months) !== Number(months)) errs.months = '回収したい期間は1か月単位で入力してください。';
      if (Object.keys(errs).length) return { ok: false, errs: errs };
      var total = cost + extra;
      var need = total === 0 ? 0 : Math.ceil(total / profit);
      return { ok: true, total: total, need: need, perMonth: need / months };
    }
  };
  window.__LP_SIM__ = Sim; // 動作確認用（UIには影響しない）

  safe(function () {
    var ids = ['cost', 'profit', 'extra', 'months'];
    var inp = {}; ids.forEach(function (k) { inp[k] = $('#s-' + k); });
    if (!inp.cost) return;
    var oNeed = $('#o-need'), oMonth = $('#o-month'), oTotal = $('#o-total'), oMsg = $('#o-msg');
    var read = function (el) { var s = String(el.value).trim(); if (s === '') return ''; return Number(s); };
    function run() {
      // ブラウザが数字として解釈できない入力は value が '' になるので badInput も確認
      var vals = {}; ids.forEach(function (k) { vals[k] = inp[k].validity && inp[k].validity.badInput ? NaN : read(inp[k]); });
      var r = Sim.calc(vals.cost, vals.profit, vals.extra, vals.months);
      ids.forEach(function (k) {
        var e = r.ok ? '' : (r.errs[k] || '');
        inp[k].setAttribute('aria-invalid', e ? 'true' : 'false');
        $('#s-' + k + '-e').textContent = e;
      });
      if (!r.ok) {
        oNeed.textContent = '—'; oMonth.textContent = '—'; oTotal.textContent = '—';
        oMsg.hidden = false; oMsg.textContent = '入力内容を確認してください。';
        return;
      }
      oNeed.textContent = r.need.toLocaleString('ja-JP');
      oMonth.textContent = r.need === 0 ? '0人' : '約' + (Math.ceil(r.perMonth * 10) / 10).toLocaleString('ja-JP') + '人';
      oTotal.textContent = yen(r.total);
      if (r.total === 0) { oMsg.hidden = false; oMsg.textContent = '費用の合計が0円のため、回収に必要な人数は0人です。'; }
      else { oMsg.hidden = true; oMsg.textContent = ''; }
    }
    ids.forEach(function (k) { inp[k].addEventListener('input', run); inp[k].addEventListener('change', run); });
    run();
  });

  /* ---------- contact form ---------- */
  safe(function () {
    var f = $('#contact-form'); if (!f) return;
    var st = $('#f-status'), btn = $('#f-submit');
    var fields = {
      name: { el: $('#f-name'), err: $('#f-name-e') },
      contact: { el: $('#f-contact'), err: $('#f-contact-e') },
      message: { el: $('#f-msg'), err: $('#f-msg-e') },
      files: { el: $('#f-file'), err: $('#f-file-e') },
      agree: { el: $('#f-agree'), err: $('#f-agree-e') }
    };
    var EMAIL = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/;
    var TEL = /^[0-9０-９\-－ー+()（）\s]{10,20}$/;

    function check(key) {
      var x = fields[key], el = x.el, msg = '';
      if (key === 'name' && !el.value.trim()) msg = 'お名前または店名を入力してください。';
      if (key === 'contact') {
        var v = el.value.trim(), digits = v.replace(/[^0-9０-９]/g, '');
        if (!v) msg = 'メールアドレスか電話番号を入力してください。';
        else if (!(EMAIL.test(v) || (TEL.test(v) && digits.length >= 10 && digits.length <= 11)))
          msg = 'メールアドレス（例：name@example.jp）か、電話番号（10〜11桁）の形で入力してください。';
      }
      if (key === 'message' && !el.value.trim()) msg = 'ご相談内容をひと言でも入力してください。';
      if (key === 'files' && !el.disabled && el.files && el.files.length) {
        var total = 0, bad = false;
        Array.prototype.forEach.call(el.files, function (fl) { total += fl.size; if (!/^image\/|^application\/pdf$/.test(fl.type)) bad = true; });
        if (bad) msg = '画像またはPDFのみ添付できます。';
        else if (total > 10 * 1024 * 1024) msg = '添付ファイルは合計10MBまでです。';
      }
      if (key === 'agree' && !el.checked) msg = '個人情報の取り扱いへの同意が必要です。';
      x.err.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }
    Object.keys(fields).forEach(function (k) {
      var el = fields[k].el;
      el.addEventListener(k === 'agree' || k === 'files' ? 'change' : 'blur', function () { if (el.value || k === 'agree' || el.getAttribute('aria-invalid') === 'true') check(k); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(k); });
    });
    function status(type, text) {
      st.className = 'status show ' + type;
      st.textContent = text;
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(fields).forEach(function (k) { if (!check(k) && !firstBad) firstBad = fields[k].el; });
      if (firstBad) { status('err', '入力内容に確認が必要な項目があります。'); firstBad.focus(); return; }

      if (!CONFIG.formEndpoint) {
        if (CONFIG.mail) {
          // 送信先サーバーがない間は、入力内容を入れたメール作成画面を開く（送信はご本人のメールアプリで行う）
          var body = 'お名前・店名：' + fields.name.el.value.trim() + '\n' +
            'ご連絡先：' + fields.contact.el.value.trim() + '\n\n' +
            '伝えたいこと：\n' + fields.message.el.value.trim().slice(0, 1500) + '\n\n' +
            '（メモや写真があれば、このメールに添付してお送りください）';
          var href = 'mailto:' + CONFIG.mail + '?subject=' + encodeURIComponent('【縦型CM制作】ご相談') + '&body=' + encodeURIComponent(body);
          status('warn', 'メールアプリが開きます。内容を確認して、メールアプリの送信ボタンを押すとご相談が届きます。開かない場合は ' + CONFIG.mail + ' 宛てに直接お送りください。');
          window.location.href = href;
          return;
        }
        // 送信先が未設定。送れたように見せない。
        status('warn', 'このフォームはまだ送信先が設定されていないため、送信されていません。お手数ですが、公開後にあらためてお試しください。');
        return;
      }
      btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      var label = btn.textContent; btn.textContent = '送信しています…';
      status('warn', '送信しています。画面を閉じずにお待ちください。');
      var fd = new FormData(f);
      if (!CONFIG.acceptFiles) fd.delete('files');
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      fetch(CONFIG.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          status('ok', 'ご相談を受け付けました。内容を確認し、ご連絡します。');
          f.reset();
          Object.keys(fields).forEach(function (k) { fields[k].el.setAttribute('aria-invalid', 'false'); });
        })
        .catch(function () {
          status('err', '送信できませんでした。通信環境をご確認のうえ、もう一度お試しください。入力内容は残っています。');
        })
        .then(function () {
          if (timer) clearTimeout(timer);
          btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = label;
          st.setAttribute('tabindex', '-1'); st.focus();
        });
    });
  });

  /* ---------- sticky CTA ---------- */
  safe(function () {
    var bar = $('#sticky-cta'), hero = $('.hero'), contact = $('#contact');
    if (!bar || !hasIO) return;
    var heroOut = false, nearForm = false;
    var upd = function () {
      var on = heroOut && !nearForm;
      bar.classList.toggle('show', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      var a = bar.querySelector('a'); if (a) a.tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(function (es) { heroOut = !es[es.length - 1].isIntersecting; upd(); }, { threshold: 0 }).observe(hero.querySelector('.ctas') || hero);
    new IntersectionObserver(function (es) { nearForm = es[es.length - 1].isIntersecting; upd(); }, { rootMargin: '0px 0px 200px 0px' }).observe(contact);
    upd();
  });
})();
