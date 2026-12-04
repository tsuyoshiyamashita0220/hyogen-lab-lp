/* 化けるLP。 — main.js
   外部ライブラリなし。設定値・ユーザー入力は textContent で表示し、innerHTML には入れない。 */
(function () {
  'use strict';
  var C = window.SITE_CONFIG || {};
  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduced = function () { return !!mq.matches; };
  var hasIO = 'IntersectionObserver' in window;
  function safe(fn) { try { fn(); } catch (e) { if (window.console) console.warn('[LP]', e); } }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---------- header / burger ---------- */
  safe(function () {
    var btn = $('.burger'), nav = $('#gnav');
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      nav.classList.toggle('open', open);
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  });

  /* ---------- reveal ---------- */
  safe(function () {
    var items = $$('.rv');
    if (!hasIO || reduced()) { items.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function (e) { io.observe(e); });
    setTimeout(function () { // 保険：監視が働かない環境でも表示
      items.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('in'); });
    }, 2500);
  });
  requestAnimationFrame(function () { root.classList.add('is-ready'); });

  /* ---------- FV canvas: 波形 → グラフ ---------- */
  safe(function () {
    var cv = $('#fv-canvas'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var N = window.innerWidth < 700 ? 520 : 900;
    var pts = [], W = 0, H = 0, dpr = 1, t0 = performance.now(), running = false, visible = true, raf = 0;
    var PAL = ['#111827', '#111827', '#111827', '#FF3B3B', '#2F6BFF', '#FFC531', '#18B37E'];
    for (var i = 0; i < N; i++) { var q = Math.random(); pts.push({ u: i / (N - 1), r: Math.random(), col: q < 0.5 ? PAL[0] : q < 0.72 ? PAL[3] : q < 0.86 ? PAL[4] : q < 0.94 ? PAL[5] : PAL[6] }); }
    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(200, Math.round(r.width)); H = Math.max(200, Math.round(r.height));
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function wave(p, t) { // 状態A：音声波形
      var x = 0.06 + p.u * 0.88;
      var env = Math.sin(Math.PI * p.u);
      var y = 0.5 + env * 0.26 * (Math.sin(p.u * 24 + t * 2.2) * 0.55 + Math.sin(p.u * 61 - t * 3.1) * 0.3 + Math.sin(p.u * 7 + t) * 0.15);
      y += (p.r - 0.5) * 0.02;
      return [x, y];
    }
    var BARS = 9;
    function bars(p, t) { // 状態B：右肩上がりの棒グラフ
      var b = Math.min(BARS - 1, Math.floor(p.u * BARS));
      var k = (p.u * BARS) - b;
      var h = 0.12 + 0.68 * Math.pow((b + 1) / BARS, 1.35);
      var x = 0.1 + b * (0.8 / BARS) + 0.008 + p.r * (0.8 / BARS - 0.03);
      var y = 0.88 - k * h;
      y += Math.sin(t * 1.4 + b) * 0.004;
      return [x, y];
    }
    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function draw(now, frozen) {
      var t = (now - t0) / 1000;
      // 周期 9 秒：波形 3.2s → 変化 1.3s → グラフ 3.2s → 戻る 1.3s
      var c = t % 9, m;
      if (frozen) m = 1;
      else if (c < 3.2) m = 0; else if (c < 4.5) m = ease((c - 3.2) / 1.3); else if (c < 7.7) m = 1; else m = 1 - ease((c - 7.7) / 1.3);
      ctx.clearRect(0, 0, W, H);
      // 計測線
      ctx.strokeStyle = 'rgba(17,24,39,.07)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (var g = 1; g < 10; g++) { var gy = Math.round(H * g / 10) + 0.5; ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(17,24,39,.35)'; ctx.beginPath(); ctx.moveTo(W * 0.06, H * 0.88 + 0.5); ctx.lineTo(W * 0.94, H * 0.88 + 0.5); ctx.stroke();
      var s = Math.max(3, Math.round(W / 200));
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var lag = Math.max(0, Math.min(1, m * 1.35 - p.u * 0.35));
        var a = wave(p, t), b = bars(p, t);
        var x = (a[0] + (b[0] - a[0]) * lag) * W, y = (a[1] + (b[1] - a[1]) * lag) * H;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(x, y, p.col === '#111827' ? s * 0.5 : s * 0.75, 0, 6.2832); ctx.fill();
      }
      // 注記
      ctx.fillStyle = '#6B7280'; ctx.font = '700 ' + Math.max(10, Math.round(W / 52)) + 'px Archivo, Arial, sans-serif';
      ctx.fillText(m < 0.5 ? 'SIGNAL / 表現' : 'RESPONSE / 行動', W * 0.06, H * 0.08);
      ctx.fillText('t = ' + (c).toFixed(1) + 's', W * 0.8, H * 0.08);
    }
    function loop(now) { if (!running) return; draw(now, false); raf = requestAnimationFrame(loop); }
    function start() { if (running || reduced()) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size();
    if (reduced()) draw(performance.now(), true); else start();
    window.addEventListener('resize', function () { size(); if (!running) draw(performance.now(), true); });
    if (hasIO) new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible && !doc.hidden) start(); else stop(); }, { threshold: 0 }).observe(cv);
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else if (visible) start(); });
    if (mq.addEventListener) mq.addEventListener('change', function () { if (reduced()) { stop(); draw(performance.now(), true); } else start(); });
  });

  /* ---------- イラストの視差（スクロールでゆっくり動く） ---------- */
  safe(function () {
    var ims = $$('.illust'); if (!ims.length || reduced()) return;
    var tick = false;
    function upd() {
      tick = false; var vh = innerHeight;
      ims.forEach(function (f) {
        var r = f.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var c = (r.top + r.height / 2 - vh / 2) / vh; // -1〜1
        f.style.setProperty('--py', (c * -24).toFixed(1) + 'px');
      });
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, {passive: true});
    upd();
  });

  /* ---------- 04 診断チャート ---------- */
  safe(function () {
    var box = $('#diag'); if (!box) return;
    var Q = [
      '商品やサービスの強みを、ひと言で説明できますか？',
      'お客様が「なぜ自社を選ぶのか」を理解していますか？',
      'LPに人を集める方法（検索・SNS・広告など）は決まっていますか？',
      'LPに載せる文章や写真を、自社で用意できますか？',
      '公開後に、問い合わせ数などの効果を測る予定はありますか？'
    ];
    var SHORT = ['強みを説明できる', '選ばれる理由を理解', '集客方法が決まっている', '素材を自社で用意できる', '効果測定の予定がある'];
    var R = {
      self: { t: '自社制作・ノーコード', w: '伝えることが明確で、素材も自社で用意できる状態です。まずは小さく公開し、反応を見ながら直していく進め方が合いそうです。' },
      tmpl: { t: 'テンプレート型の制作', w: '伝える内容と素材がそろっていて、集客の方法も見えています。決まった型を使って、早く・費用を抑えて形にする制作が合いそうです。' },
      design: { t: 'デザイン中心の制作', w: '戦略と素材がそろい、公開後の測定も予定されています。伝える内容を、質の高いデザインと実装で形にする制作が合いそうです。' },
      strat: { t: '戦略設計型の制作', w: '強みや選ばれる理由、伝える文章を整理するところから始めると、効果が出やすい状態です。分析・言葉・デザイン・改善までを一貫して設計する制作が合いそうです。', us: true }
    };
    function judge(a) {
      if (!a[0] || !a[1] || !a[3]) return 'strat';
      if (!a[4] && !a[2]) return 'self';
      if (!a[4]) return 'tmpl';
      return 'design';
    }
    var ans = [], q = $('.diag-q', box), tx = $('#dq-text'), no = $('#dq-no'), back = $('#dq-back'), res = $('#diag-result'), dots = $$('.diag-track li', box);
    function paint() {
      dots.forEach(function (d, i) { d.className = i < ans.length ? 'done' : (i === ans.length ? 'now' : ''); });
    }
    function show() {
      paint();
      if (ans.length >= Q.length) {
        var k = judge(ans), r = R[k];
        q.hidden = true; res.hidden = false;
        var ty = $('#dr-type'); ty.textContent = '';
        var span = el('span', r.us ? 'us' : '', r.t); ty.appendChild(span);
        if (r.us) ty.appendChild(doc.createTextNode(' が合いそうです'));
        $('#dr-why').textContent = r.w;
        var ul = $('#dr-ans'); ul.textContent = '';
        ans.forEach(function (v, i) { var li = el('li'); li.appendChild(doc.createTextNode(SHORT[i] + '：')); li.appendChild(el('b', '', v ? 'はい' : 'いいえ')); ul.appendChild(li); });
        res.focus();
        return;
      }
      q.hidden = false; res.hidden = true;
      no.textContent = String(ans.length + 1);
      tx.textContent = Q[ans.length];
      back.hidden = ans.length === 0;
      q.classList.remove('swap'); void q.offsetWidth; q.classList.add('swap');
    }
    $$('.dbtn', box).forEach(function (b) {
      b.addEventListener('click', function () { ans.push(b.getAttribute('data-ans') === '1'); show(); if (ans.length < Q.length) $('.dbtn', box).focus(); });
    });
    back.addEventListener('click', function () { ans.pop(); show(); $('.dbtn', box).focus(); });
    $('#dr-retry').addEventListener('click', function () { ans = []; show(); $('.dbtn', box).focus(); });
    window.__LP_DIAG__ = judge; // 動作確認用
    show();
  });

  /* ---------- 06 売上シミュレーター ---------- */
  var ROI = {
    calc: function (v, p, a, b) {
      var e = {};
      function chk(k, x, min, max, label) {
        if (x === '' || x === null || isNaN(x)) e[k] = label + 'を数字で入力してください。';
        else if (x < min) e[k] = label + 'は' + min + '以上で入力してください。';
        else if (max != null && x > max) e[k] = label + 'は' + max + '以下で入力してください。';
      }
      chk('visit', v, 0, 100000000, '訪問者数'); chk('price', p, 0, 1000000000, '商品単価');
      chk('a', a, 0, 100, '購入率A'); chk('b', b, 0, 100, '購入率B');
      if (!e.visit && Math.floor(v) !== v) e.visit = '訪問者数は整数で入力してください。';
      if (Object.keys(e).length) return { ok: false, e: e };
      var na = v * a / 100, nb = v * b / 100;
      return { ok: true, na: na, nb: nb, sa: na * p, sb: nb * p, dm: (nb - na) * p, dy: (nb - na) * p * 12 };
    }
  };
  window.__LP_ROI__ = ROI;
  function yen(n) { // 万円・億円表記
    var s = n < 0 ? '−' : '', x = Math.abs(n);
    if (x >= 100000000) return s + (Math.round(x / 1000000) / 100).toLocaleString('ja-JP') + '億円';
    if (x >= 10000) return s + (Math.round(x / 1000) / 10).toLocaleString('ja-JP') + '万円';
    return s + Math.round(x).toLocaleString('ja-JP') + '円';
  }
  function cnt(n) { return (Math.round(n * 10) / 10).toLocaleString('ja-JP') + '件'; }
  safe(function () {
    var ids = { visit: '#r-visit', price: '#r-price', a: '#r-a', b: '#r-b' }, inp = {};
    Object.keys(ids).forEach(function (k) { inp[k] = $(ids[k]); });
    if (!inp.visit) return;
    var sens = $('#sens-body');
    function val(x) { if (x.validity && x.validity.badInput) return NaN; var s = String(x.value).trim(); return s === '' ? '' : Number(s); }
    function run() {
      var v = {}; Object.keys(inp).forEach(function (k) { v[k] = val(inp[k]); });
      var r = ROI.calc(v.visit, v.price, v.a, v.b);
      Object.keys(inp).forEach(function (k) {
        var m = r.ok ? '' : (r.e[k] || '');
        inp[k].setAttribute('aria-invalid', m ? 'true' : 'false');
        $(ids[k] + '-e').textContent = m;
      });
      var msg = $('#o-msg');
      if (!r.ok) {
        ['#o-a-sales', '#o-b-sales', '#o-a-n', '#o-b-n', '#o-diff-m', '#o-diff-y'].forEach(function (s) { $(s).textContent = '—'; });
        msg.hidden = false; msg.textContent = '入力内容を確認してください。';
        return;
      }
      msg.hidden = true;
      $('#o-a-rate').textContent = v.a + '％'; $('#o-b-rate').textContent = v.b + '％';
      $('#o-a-sales').textContent = yen(r.sa); $('#o-b-sales').textContent = yen(r.sb);
      $('#o-a-n').textContent = cnt(r.na); $('#o-b-n').textContent = cnt(r.nb);
      var mx = Math.max(r.sa, r.sb, 1);
      $('#o-a-bar').style.setProperty('--w', (r.sa / mx * 100) + '%');
      $('#o-b-bar').style.setProperty('--w', (r.sb / mx * 100) + '%');
      $('#o-diff-m').textContent = (r.dm >= 0 ? '＋' : '') + yen(r.dm);
      $('#o-diff-y').textContent = (r.dy >= 0 ? '＋' : '') + yen(r.dy);
      // 感度表：0.5％刻み
      sens.textContent = '';
      [0.5, 1, 1.5, 2, 2.5, 3].forEach(function (rate) {
        var tr = el('tr'); if (rate === v.a || rate === v.b) tr.className = 'cur';
        var n = v.visit * rate / 100;
        tr.appendChild(el('td', '', rate.toFixed(1) + '％'));
        tr.appendChild(el('td', '', cnt(n)));
        tr.appendChild(el('td', '', yen(n * v.price)));
        sens.appendChild(tr);
      });
    }
    Object.keys(inp).forEach(function (k) { inp[k].addEventListener('input', run); });
    run();
  });

  /* ---------- 11 制作実績（設定ファイルから描画） ---------- */
  var players = [];
  safe(function () {
    var list = $('#works-list'); if (!list) return;
    var items = (C.works || []).filter(function (w) { return w && w.approved; });
    items.forEach(function (w, i) {
      var art = el('article', 'work rv' + (i % 2 ? ' work--rev' : ''));
      var media = el('div', 'work-media');
      if (w.type === 'video') {
        var frames = (w.frames || []).slice(0, 3);
        if (frames.length) { media.classList.add('work-media--phones', 'work-media--feat'); }
        var ph = el('div', 'phone');
        var v = el('video'); v.setAttribute('playsinline', ''); v.preload = 'none'; v.poster = w.poster; v.muted = true; v.controls = false;
        v.setAttribute('aria-label', w.title + '（動画）');
        var img = el('img'); img.src = w.poster; img.alt = w.title + 'の一場面'; img.loading = 'lazy'; img.width = 540; img.height = 960;
        ph.appendChild(img);
        var pl = el('div', 'play');
        var btn = el('button'); btn.type = 'button';
        btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
        var lab = el('span', '', '再生'); btn.appendChild(lab);
        btn.setAttribute('aria-label', w.title + 'を再生');
        pl.appendChild(btn); ph.appendChild(pl);
        btn.addEventListener('click', function () {
          if (!v.parentNode) { v.src = w.src; v.controls = true; v.muted = false; ph.replaceChild(v, img); pl.remove(); }
          players.forEach(function (o) { if (o !== v) o.pause(); });
          var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
          v.focus();
        });
        players.push(v);
        v.addEventListener('error', function () { var m = el('p', 'note', '動画を読み込めませんでした。時間をおいて再度お試しください。'); m.style.color = '#fff'; if (!ph.querySelector('.note')) ph.appendChild(m); });
        if (frames.length) {
          media.appendChild(ph);
          frames.forEach(function (f, j) { var fr = el('div', 'frame'); var im = el('img'); im.src = f; im.alt = ''; im.loading = 'lazy'; im.width = 540; im.height = 960; fr.appendChild(im); media.appendChild(fr); });
        } else media.appendChild(ph);
      } else if (w.type === 'compare') {
        var cmp = el('div', 'cmp');
        var a = el('img', 'cmp-a'); a.src = w.after; a.alt = 'AFTER：リニューアル後の画面'; a.loading = 'lazy'; a.width = 540; a.height = 960;
        var b = el('img', 'cmp-b'); b.src = w.before; b.alt = 'BEFORE：元の画面'; b.loading = 'lazy'; b.width = 540; b.height = 960;
        var r = el('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = 50; r.setAttribute('aria-label', 'BEFOREとAFTERの表示割合');
        var line = el('span', 'cmp-line'); line.setAttribute('aria-hidden', 'true');
        cmp.appendChild(a); cmp.appendChild(b); cmp.appendChild(el('span', 'cmp-tag l', 'BEFORE')); cmp.appendChild(el('span', 'cmp-tag r', 'AFTER')); cmp.appendChild(r); cmp.appendChild(line);
        var setp = function () { cmp.style.setProperty('--pos', r.value + '%'); r.setAttribute('aria-valuetext', 'BEFORE ' + r.value + '％'); };
        r.addEventListener('input', setp); setp();
        media.appendChild(cmp);
      } else {
        var sh = el('div', 'shots');
        var d = el('img'); d.src = w.image; d.alt = w.title + '（パソコン表示）'; d.loading = 'lazy';
        sh.appendChild(d);
        if (w.imageMobile) { var mo = el('img'); mo.src = w.imageMobile; mo.alt = w.title + '（スマートフォン表示）'; mo.loading = 'lazy'; sh.appendChild(mo); }
        media.appendChild(sh);
      }
      var tx = el('div', 'work-text');
      tx.appendChild(el('p', 'work-no', 'WORK ' + String(i + 1).padStart(2, '0')));
      var ul = el('ul', 'work-meta'); (w.category || []).forEach(function (c) { ul.appendChild(el('li', '', c)); }); tx.appendChild(ul);
      tx.appendChild(el('p', 'work-client', w.client || ''));
      tx.appendChild(el('h3', '', w.title || ''));
      tx.appendChild(el('p', 'work-sum', w.summary || ''));
      if (w.link && /^https:\/\//.test(w.link)) {
        var ln = el('a', 'work-link', '公開中のページを見る ↗'); ln.href = w.link; ln.target = '_blank'; ln.rel = 'noopener noreferrer'; tx.appendChild(ln);
      }
      art.appendChild(media); art.appendChild(tx);
      list.appendChild(art);
      if (hasIO && !reduced()) { new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { art.classList.add('in'); o.disconnect(); } }, { threshold: 0.05 }).observe(art); }
      else art.classList.add('in');
    });
    if (!items.length) list.appendChild(el('p', 'note', '制作実績は準備中です。'));
  });

  /* ---------- 13 料金（設定ファイル） ---------- */
  safe(function () {
    var P = C.pricing || {}, box = $('#price-val'), flag = $('#price-flag');
    if (!box) return;
    if (P.approved || P.showProvisional) {
      box.textContent = '';
      box.appendChild(el('span', 'num', P.price || ''));
      box.appendChild(el('span', 'unit', P.unit || ''));
      flag.hidden = !!P.approved;
    }
  });

  /* ---------- 連絡先・フッター（設定ファイル） ---------- */
  safe(function () {
    var ct = C.contact || {}, co = C.company || {};
    var t = $('[data-tel]'), m = $('[data-mail]');
    if (t) { t.textContent = ''; if (ct.tel) { var a = el('a', '', ct.tel); a.href = 'tel:' + ct.tel.replace(/[^\d+]/g, ''); t.appendChild(a); } else t.parentNode.hidden = true; }
    if (m) { m.textContent = ''; if (ct.mail) { var b = el('a', '', ct.mail); b.href = 'mailto:' + ct.mail; m.appendChild(b); } else m.parentNode.hidden = true; }
    if (co.operator) $('[data-operator]').textContent = co.operator;
    if (co.lab) $('[data-lab]').textContent = co.lab;
    var ad = $('[data-address]'); if (co.address) ad.textContent = co.address; else $('[data-address-row]').hidden = true;
    if (co.website && /^https?:\/\//.test(co.website)) { var w = $('[data-website]'); w.href = co.website; w.textContent = co.website.replace(/^https?:\/\//, ''); $('[data-website-row]').hidden = false; }
    $('#year').textContent = String(new Date().getFullYear());
  });

  /* ---------- 15 お問い合わせフォーム ---------- */
  safe(function () {
    var f = $('#cform'); if (!f) return;
    var ct = C.contact || {}, mode = $('#form-mode'), st = $('#c-status'), btn = $('#c-submit');
    var endpoint = ct.formEndpoint || '', mail = ct.mail || '';
    if (!endpoint) {
      mode.textContent = mail
        ? '現在、このフォームは送信サーバーに接続していません。送信ボタンを押すと、入力内容が入ったメール作成画面が開きます。メールアプリから送信すると、ご相談が届きます。'
        : '現在、このフォームは送信先が設定されていないため、送信できません。';
    }
    var F = {
      name: ['#c-name', function (v) { return v ? '' : 'お名前を入力してください。'; }],
      company: ['#c-company', function (v) { return v ? '' : '会社名または屋号を入力してください。'; }],
      mail: ['#c-mail', function (v) { return !v ? 'メールアドレスを入力してください。' : (/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(v) ? '' : 'メールアドレスの形式をご確認ください（例：name@example.jp）。'); }],
      tel: ['#c-tel', function (v) { if (!v) return ''; var d = v.replace(/[^0-9０-９]/g, ''); return (/^[0-9０-９\-－ー+()（）\s]+$/.test(v) && d.length >= 10 && d.length <= 11) ? '' : '電話番号は10〜11桁の数字で入力してください。'; }],
      url: ['#c-url', function (v) { return !v || /^https?:\/\/[^\s]+\.[^\s]+$/.test(v) ? '' : 'URLは https:// から入力してください。'; }],
      msg: ['#c-msg', function (v) { return v ? '' : 'ご相談内容を入力してください。'; }],
      agree: ['#c-agree', function (v, e) { return e.checked ? '' : '個人情報の取り扱いへの同意が必要です。'; }]
    };
    function check(k) {
      var e = $(F[k][0]), m = F[k][1](String(e.value || '').trim(), e);
      $(F[k][0] + '-e').textContent = m;
      e.setAttribute('aria-invalid', m ? 'true' : 'false');
      return !m;
    }
    Object.keys(F).forEach(function (k) {
      var e = $(F[k][0]);
      e.addEventListener(k === 'agree' ? 'change' : 'blur', function () { if (k === 'agree' || e.value) check(k); });
      e.addEventListener('input', function () { if (e.getAttribute('aria-invalid') === 'true') check(k); });
    });
    function status(type, text) { st.className = 'status ' + type; st.textContent = text; }
    function val(s) { return String($(s).value || '').trim(); }
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var first = null;
      Object.keys(F).forEach(function (k) { if (!check(k) && !first) first = $(F[k][0]); });
      if (first) { status('err', '入力内容に確認が必要な項目があります。'); first.focus(); return; }
      if (!endpoint) {
        if (!mail) { status('warn', '送信先が設定されていないため、送信されていません。'); return; }
        var body = [
          'お名前：' + val('#c-name'), '会社名・屋号：' + val('#c-company'), 'メール：' + val('#c-mail'),
          '電話：' + (val('#c-tel') || '（未記入）'), '現在のサイト：' + (val('#c-url') || '（未記入）'),
          'ご希望の予算：' + (val('#c-budget') || '（未選択）'), '', 'ご相談内容：', val('#c-msg').slice(0, 1500)
        ].join('\n');
        status('warn', 'メールアプリを開きます。内容を確認し、メールアプリの送信ボタンを押すとご相談が届きます。メールアプリが開かない場合は ' + mail + ' まで直接お送りください。');
        window.location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('【化けるLP。】ご相談') + '&body=' + encodeURIComponent(body);
        return;
      }
      btn.disabled = true; var label = btn.querySelector('span').textContent; btn.querySelector('span').textContent = '送信しています…';
      status('warn', '送信しています。画面を閉じずにお待ちください。');
      var ctrl = 'AbortController' in window ? new AbortController() : null, tm = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : 0;
      fetch(endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
        .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); status('ok', 'ご相談を受け付けました。内容を確認し、ご連絡いたします。'); f.reset(); })
        .catch(function () { status('err', '送信できませんでした。通信環境をご確認のうえ、もう一度お試しください。入力内容は残っています。'); })
        .then(function () { if (tm) clearTimeout(tm); btn.disabled = false; btn.querySelector('span').textContent = label; st.setAttribute('tabindex', '-1'); st.focus(); });
    });
  });

  /* ---------- スマホ固定CTA ---------- */
  safe(function () {
    var s = $('#sticky'), fv = $('.fv-cta'), ct = $('#contact'), ft = $('.ft');
    if (!s || !hasIO) return;
    var past = false, near = false;
    function upd() { var on = past && !near; s.classList.toggle('show', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); s.tabIndex = on ? 0 : -1; }
    new IntersectionObserver(function (es) { var e = es[es.length - 1]; past = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }).observe(fv);
    var nearSet = {};
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { nearSet[e.target === ct ? 'c' : 'f'] = e.isIntersecting; }); near = !!(nearSet.c || nearSet.f); upd(); }, { rootMargin: '0px 0px 120px 0px' });
    io.observe(ct); io.observe(ft);
  });
})();
