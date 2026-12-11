/* ==========================================================================
   widgets1.js — toys 1..13
   ========================================================================== */
(function () {
  "use strict";
  var W = window.WIDGETS = window.WIDGETS || {};
  var h = window.HL.h, pick = window.HL.pick, clamp = window.HL.clamp;

  function stageBox(stage) { stage.innerHTML = ""; return stage; }

  /* ---------------------------------------------------------------- board */
  W.board = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var bw = h("div", "w-board-wrap");
    var board = h("div", "w-board");
    var msg = h("div", "w-board-msg", "黑棋先行，五子连珠即胜");
    var row = h("div", "w-row");
    var reset = h("button", "w-btn", "重开一局");
    row.appendChild(reset);
    bw.appendChild(board); bw.appendChild(msg); bw.appendChild(row);
    wrap.appendChild(bw); stage.appendChild(wrap);

    var N = 9, cells = [], turn = 1, over = false, count = 0;
    for (var i = 0; i < N * N; i++) {
      var c = h("button", "w-cell");
      c.setAttribute("data-i", i);
      c.setAttribute("aria-label", "第" + (i + 1) + "格");
      board.appendChild(c);
      cells.push(c);
    }
    function idx(r, c) { return r * N + c; }
    function get(r, c) { return (r < 0 || c < 0 || r >= N || c >= N) ? 0 : (cells[idx(r, c)].getAttribute("data-v") | 0); }
    function winAt(r, c, v) {
      var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (var d = 0; d < 4; d++) {
        var n = 1;
        for (var s = 1; s < 5; s++) { if (get(r + dirs[d][0] * s, c + dirs[d][1] * s) === v) n++; else break; }
        for (var s2 = 1; s2 < 5; s2++) { if (get(r - dirs[d][0] * s2, c - dirs[d][1] * s2) === v) n++; else break; }
        if (n >= 5) return true;
      }
      return false;
    }
    board.addEventListener("click", function (e) {
      var cell = e.target.closest(".w-cell");
      if (!cell || over) return;
      var i = +cell.getAttribute("data-i");
      if (cell.getAttribute("data-v")) return;
      var r = Math.floor(i / N), c = i % N;
      cell.setAttribute("data-v", turn);
      cell.className = "w-cell " + (turn === 1 ? "b" : "w") + " last";
      cell.innerHTML = "<i></i>";
      setTimeout(function () { cell.classList.remove("last"); }, 320);
      count++;
      if (winAt(r, c, turn)) {
        over = true;
        msg.textContent = (turn === 1 ? "黑棋" : "白棋") + "五连，漂亮！";
        msg.style.color = "var(--accent)";
      } else if (count === N * N) {
        over = true; msg.textContent = "和棋，再来一局？";
      } else {
        turn = turn === 1 ? 2 : 1;
        msg.textContent = (turn === 1 ? "黑棋" : "白棋") + "落子";
      }
    });
    reset.addEventListener("click", function () {
      cells.forEach(function (c) { c.removeAttribute("data-v"); c.className = "w-cell"; c.innerHTML = ""; });
      turn = 1; over = false; count = 0; msg.textContent = "黑棋先行，五子连珠即胜";
    });
  };

  /* ------------------------------------------------------------------ ink */
  W.ink = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var box = h("div", "w-ink-wrap");
    var cv = h("canvas", "w-ink-canvas");
    var ghost = h("div", "w-ink-ghost", "静");
    box.appendChild(cv); box.appendChild(ghost);
    var tools = h("div", "w-ink-tools");
    var stat = h("span", "w-stat", "落笔即成");
    var btns = h("div", "w-row");
    var b1 = h("button", "w-btn", "换个字");
    var b2 = h("button", "w-btn", "清空");
    btns.appendChild(b1); btns.appendChild(b2);
    tools.appendChild(stat); tools.appendChild(btns);
    wrap.appendChild(box); wrap.appendChild(tools);
    stage.appendChild(wrap);

    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var drawing = false, last = null, strokes = 0;
    function size() {
      var w = cv.clientWidth, hh = cv.clientHeight;
      cv.width = Math.floor(w * dpr); cv.height = Math.floor(hh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, hh);
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(26,18,12,.9)";
    }
    size();
    window.addEventListener("resize", size);

    function pos(e) {
      var r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    cv.addEventListener("pointerdown", function (e) {
      drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId);
      ctx.beginPath(); ctx.arc(last.x, last.y, 3, 0, Math.PI * 2); ctx.fillStyle = "rgba(26,18,12,.9)"; ctx.fill();
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing) return;
      var p = pos(e);
      var d = Math.hypot(p.x - last.x, p.y - last.y);
      ctx.lineWidth = clamp(9 - d * 0.35, 1.6, 9);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p; strokes++;
      if (strokes === 40) stat.textContent = "有点意思了";
      if (strokes === 180) stat.textContent = "这幅可以落款了";
    });
    cv.addEventListener("pointerup", function () { drawing = false; });
    cv.addEventListener("pointerleave", function () { drawing = false; });

    b1.addEventListener("click", function () { ghost.textContent = pick(["静", "和", "墨", "风", "湖", "理", "听", "闲"]); });
    b2.addEventListener("click", function () { size(); strokes = 0; stat.textContent = "落笔即成"; });
  };

  /* -------------------------------------------------------------- strings */
  W.strings = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var box = h("div", "w-strings");
    var notes = ["6", "5", "4", "3", "2", "1"];
    var freqs = [196.0, 246.94, 293.66, 392.0, 493.88, 659.25];
    if (club.slug === "music") { notes = ["Do", "Re", "Mi", "Fa", "Sol", "La"]; freqs = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0]; }
    var strings = [];
    notes.forEach(function (n, i) {
      var s = h("div", "w-string");
      s.appendChild(h("span", null, n));
      s.addEventListener("pointerdown", function () { pluck(i); });
      box.appendChild(s); strings.push(s);
    });
    var label = h("div", "w-strings-label");
    label.appendChild(h("span", null, club.slug === "music" ? "拨一拨，听音阶" : "拨一拨弦，听听木头的声音"));
    label.appendChild(h("span", null, "AUDIO ON"));
    wrap.appendChild(box); wrap.appendChild(label);
    stage.appendChild(wrap);

    var ac = null;
    function pluck(i) {
      var s = strings[i];
      s.classList.remove("pluck"); void s.offsetWidth; s.classList.add("pluck");
      try {
        if (!ac) ac = window.HL.audio();
        if (!ac) return;
        if (ac.state === "suspended" && ac.resume) ac.resume();
        var t = ac.currentTime;
        var o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
        o.type = "triangle"; o.frequency.value = freqs[i];
        f.type = "lowpass"; f.frequency.value = 1800;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.18, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        o.connect(f); f.connect(g); g.connect(ac.destination);
        o.start(t); o.stop(t + 1.45);
      } catch (e) {}
    }
    label.addEventListener("click", function () {
      if (window.HL && HL.chime) { HL.chime(523.25, 0.5, 0.08); setTimeout(function () { HL.chime(659.25, 0.6, 0.07); }, 140); }
    });
  };

  /* -------------------------------------------------------------- shutter */
  W.shutter = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var box = h("div", "w-shutter-wrap");
    var lens = h("div", "w-lens");
    var scenes = [], caps = ["银杏 · 十一月", "山茶 · 初冬", "南湖 · 傍晚", "操场 · 雨前"];
    for (var i = 0; i < 4; i++) {
      var s = h("div", "w-scene s" + (i + 1) + (i === 0 ? " w-slot on" : " w-slot"));
      scenes.push(s); lens.appendChild(s);
    }
    var flash = h("div", null, "");
    flash.style.cssText = "position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .18s";
    lens.appendChild(flash);
    var meta = h("div", "w-shutter-meta");
    var cap = h("span", null, caps[0]);
    var cnt = h("span", null, "ISO 100 · 1/125 · 已拍 1 张");
    meta.appendChild(cap); meta.appendChild(cnt);
    box.appendChild(lens); box.appendChild(meta);
    wrap.appendChild(box); stage.appendChild(wrap);

    var cur = 0, shots = 1;
    lens.addEventListener("click", function () {
      flash.style.opacity = "1";
      setTimeout(function () { flash.style.opacity = "0"; }, 130);
      scenes[cur].classList.remove("on");
      cur = (cur + 1) % 4;
      scenes[cur].classList.add("on");
      shots++;
      cap.textContent = caps[cur];
      cnt.textContent = "ISO 100 · 1/125 · 已拍 " + shots + " 张";
      lens.animate([{ transform: "scale(1)" }, { transform: "scale(.97)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
    });
    lens.style.cursor = "pointer";
  };

  /* ------------------------------------------------------------ spotlight */
  W.spotlight = function (stage, club) {
    stageBox(stage);
    var lines = {
      drama: ["第一幕 · 她把信折成一只船。", "第二幕 · 所有人都在等一句台词。", "第三幕 · 灯光暗下，掌声响起。", "谢幕 · 明晚见。"],
      comedy: ["垫话：我室友最近在减肥。", "三翻：他连奶茶都点无糖的。", "四抖：然后把珍珠全吃了。", "返场：谢谢，下个包袱在下一场。"],
      language: ["开口之前，先听见自己的呼吸。", "第一句：各位老师，各位同学。", "第二句：这里是湖南理工。", "收声 · 话筒交给你。"]
    };
    var arr = lines[club.slug] || lines.language;
    var wrap = h("div", "w");
    var st = h("div", "w-stage");
    var cue = h("div", "w-cue", "SCENE 01");
    var actor = h("div", "w-actor");
    actor.innerHTML = '<svg viewBox="0 0 120 150" fill="none"><circle cx="60" cy="38" r="20" fill="#F5EFE0"/><path d="M18 150c0-30 18-52 42-52s42 22 42 52" fill="#F5EFE0"/></svg>';
    var line = h("div", "w-line on", arr[0]);
    st.appendChild(actor); st.appendChild(line); st.appendChild(cue);
    wrap.appendChild(st);
    var tip = h("div", "w-row");
    tip.style.marginTop = "12px";
    tip.appendChild(h("span", "w-hint", "在暗处移动手指，聚光灯会跟着你；点一下，进入下一句。"));
    wrap.appendChild(tip);
    stage.appendChild(wrap);

    st.addEventListener("pointermove", function (e) {
      var r = st.getBoundingClientRect();
      st.style.setProperty("--gx", ((e.clientX - r.left) / r.width * 100) + "%");
      st.style.setProperty("--gy", ((e.clientY - r.top) / r.height * 100) + "%");
    });
    st.style.cursor = "pointer";
    var i = 0;
    st.addEventListener("click", function () {
      i = (i + 1) % arr.length;
      line.classList.remove("on");
      setTimeout(function () {
        line.textContent = arr[i];
        line.classList.add("on");
        cue.textContent = "SCENE 0" + (i + 1);
      }, 220);
    });
  };

  /* ---------------------------------------------------------------- tower */
  W.tower = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var box = h("div", "w-tower-wrap");
    var tw = h("div", "w-tower");
    var row = h("div", "w-row");
    var drop = h("button", "w-btn solid", "落一块");
    var reset = h("button", "w-btn", "推翻重来");
    var stat = h("span", "w-stat", "");
    row.appendChild(drop); row.appendChild(reset); row.appendChild(stat);
    box.appendChild(tw); box.appendChild(row);
    wrap.appendChild(box); stage.appendChild(wrap);

    var layers = 0, best = 0, lean = 0, dead = false;
    function updateStat() { stat.innerHTML = "第 <b>" + layers + "</b> 层 · 最高 <b>" + best + "</b> 层"; }
    updateStat();

    drop.addEventListener("click", function () {
      if (dead) return;
      var w = 42 + Math.random() * 44;
      var off = (Math.random() - 0.5) * (100 - w) * 0.8;
      lean += Math.abs(off) * 0.12;
      var b = h("div", "w-block");
      b.style.cssText = "bottom:" + (layers * 16) + "px;left:" + (50 + off - w / 2) + "%;width:" + w + "%";
      b.style.setProperty("--fx", (off > 0 ? 40 : -40) + "px");
      b.style.setProperty("--fr", (off > 0 ? 60 : -60) + "deg");
      tw.appendChild(b);
      layers++;
      if (layers > best) best = layers;
      updateStat();
      if (lean > 11 || Math.random() < 0.07) collapse();
    });
    function collapse() {
      dead = true;
      tw.classList.add("fall");
      stat.innerHTML = "塌了，但第 <b>" + layers + "</b> 层是个好成绩";
      setTimeout(function () {
        tw.innerHTML = ""; tw.classList.remove("fall");
        layers = 0; lean = 0; dead = false; updateStat();
      }, 1100);
    }
    reset.addEventListener("click", function () {
      tw.innerHTML = ""; tw.classList.remove("fall");
      layers = 0; lean = 0; dead = false; updateStat();
    });
  };

  /* --------------------------------------------------------------- neural */
  W.neural = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var cv = h("canvas", "w-net");
    var foot = h("div", "w-row");
    foot.style.marginTop = "10px";
    var stat = h("span", "w-stat", "点亮 <b>0</b> 个神经元");
    foot.appendChild(stat);
    foot.appendChild(h("span", "w-hint", "在网里点一下，信号会顺着连线传开。"));
    wrap.appendChild(cv); wrap.appendChild(foot);
    stage.appendChild(wrap);

    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [], hits = 0, raf = 0;
    function size() {
      var w = cv.clientWidth, hh = cv.clientHeight;
      cv.width = w * dpr; cv.height = hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = [];
      for (var i = 0; i < 46; i++) nodes.push({ x: Math.random() * w, y: Math.random() * hh, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, a: 0 });
    }
    size(); window.addEventListener("resize", size);

    function draw() {
      var w = cv.clientWidth, hh = cv.clientHeight;
      ctx.clearRect(0, 0, w, hh);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > hh) n.vy *= -1;
        n.a *= .985;
        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j], dx = n.x - m.x, dy = n.y - m.y, d2 = dx * dx + dy * dy;
          if (d2 < 5200) {
            var o = (1 - d2 / 5200) * .5 + Math.max(n.a, m.a) * .45;
            ctx.strokeStyle = "rgba(120,190,190," + o.toFixed(3) + ")";
            ctx.lineWidth = .7;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
      }
      for (var k = 0; k < nodes.length; k++) {
        var p = nodes[k];
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 + p.a * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = p.a > .2 ? "rgba(232,178,58,.95)" : "rgba(14,124,123,.55)";
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    draw();

    function fire(x, y) {
      var hit = 0;
      nodes.forEach(function (n) {
        var d = Math.hypot(n.x - x, n.y - y);
        if (d < 70) { n.a = 1; hit++; }
      });
      if (hit) { hits += hit; stat.innerHTML = "点亮 <b>" + hits + "</b> 个神经元"; }
    }
    cv.addEventListener("pointerdown", function (e) {
      var r = cv.getBoundingClientRect();
      fire(e.clientX - r.left, e.clientY - r.top);
    });
    cv.style.touchAction = "none";
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelAnimationFrame(raf); else draw();
    });
  };

  /* ---------------------------------------------------------------- mixer */
  W.mixer = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var box = h("div", "w-mixer");
    var bases = [{ n: "水感基底", c: "#DCE9F2" }, { n: "乳木果基底", c: "#F1E3CF" }, { n: "芦荟凝胶", c: "#DDEBD3" }];
    var pips = [{ n: "胭脂", c: "#D94F5C" }, { n: "蜜蜡", c: "#E9A13B" }, { n: "紫草", c: "#7B5BD6" }, { n: "青黛", c: "#3FA796" }];
    var bi = 0, pi = 0;
    var dropWrap = h("div", "w-drop-row");
    var drops = h("div", "w-drops");
    drops.appendChild(h("i")); drops.appendChild(h("i"));
    var formula = h("div", "w-formula");
    dropWrap.appendChild(drops); dropWrap.appendChild(formula);
    var swA = h("div", "w-swatches"), swB = h("div", "w-swatches");
    bases.forEach(function (b, i) {
      var s = h("button", "w-swatch" + (i === 0 ? " on" : ""));
      s.style.background = b.c; s.title = b.n;
      s.addEventListener("click", function () { bi = i; Array.prototype.forEach.call(swA.children, function (x) { x.classList.remove("on"); }); s.classList.add("on"); render(); });
      swA.appendChild(s);
    });
    pips.forEach(function (b, i) {
      var s = h("button", "w-swatch" + (i === 0 ? " on" : ""));
      s.style.background = b.c; s.title = b.n;
      s.addEventListener("click", function () { pi = i; Array.prototype.forEach.call(swB.children, function (x) { x.classList.remove("on"); }); s.classList.add("on"); render(); });
      swB.appendChild(s);
    });
    function mix(a, b, t) {
      var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
      var r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
      var g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
      var bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
      return "rgb(" + r + "," + g + "," + bl + ")";
    }
    function render() {
      drops.style.setProperty("--a", bases[bi].c);
      drops.style.setProperty("--b", pips[pi].c);
      var out = mix(bases[bi].c, pips[pi].c, 0.42);
      formula.innerHTML = "<b>" + bases[bi].n + "</b><br>+ " + pips[pi].n + "色粉 3%<br>= " + out;
      drops.style.background = "color-mix(in srgb, " + bases[bi].c + " 62%, " + pips[pi].c + ")";
    }
    box.appendChild(h("div", "w-hint", "选一个基底，再挑一味色素，摇一摇"));
    box.appendChild(swA); box.appendChild(swB);
    box.appendChild(dropWrap);
    var btn = h("button", "w-btn solid", "摇匀，起个名字");
    var nameEl = h("div", "w-say", "");
    btn.addEventListener("click", function () {
      nameEl.textContent = pips[pi].n + "·" + bases[bi].n.replace(/基底|凝胶/, "") + " " + pick(["01", "02", "03", "限定", "夜航"]) + " 号";
    });
    box.appendChild(btn); box.appendChild(nameEl);
    wrap.appendChild(box); stage.appendChild(wrap);
    render();
  };

  /* ----------------------------------------------------------------- leaf */
  W.leaf = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var box = h("div", "w-leaf-wrap");
    var cv = h("canvas", "w-leaf-canvas");
    var row = h("div", "w-row");
    row.style.marginTop = "10px";
    var stat = h("span", "w-stat", "已拓 <b>0</b>%");
    var again = h("button", "w-btn", "换张纸");
    row.appendChild(stat); row.appendChild(again);
    box.appendChild(cv);
    wrap.appendChild(box); wrap.appendChild(row);
    stage.appendChild(wrap);

    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var reveal = [], cols = 26, rows = 18, mask = [], drawn = 0;
    var Wd = 0, Hd = 0;

    function leafPath(c, cx, cy, s) {
      c.beginPath();
      c.moveTo(cx, cy - s);
      c.bezierCurveTo(cx + s * .95, cy - s * .7, cx + s * .8, cy + s * .55, cx, cy + s);
      c.bezierCurveTo(cx - s * .8, cy + s * .55, cx - s * .95, cy - s * .7, cx, cy - s);
      c.closePath();
    }
    function build() {
      var w = cv.clientWidth, hh = cv.clientHeight;
      Wd = w; Hd = hh;
      cv.width = w * dpr; cv.height = hh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var bg = getComputedStyle(document.body).getPropertyValue("--card").trim() || "#fffdf7";
      ctx.clearRect(0, 0, w, hh);
      ctx.save();
      var s = Math.min(w, hh) * 0.36, cx = w / 2, cy = hh / 2;
      leafPath(ctx, cx, cy, s);
      var g = ctx.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
      g.addColorStop(0, "#6E8F52"); g.addColorStop(.55, "#48693C"); g.addColorStop(1, "#2C4429");
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(240,246,230,.5)"; ctx.lineWidth = 1.2;
      for (var i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + s * .86);
        ctx.quadraticCurveTo(cx + i * s * .22, cy, cx + i * s * .3, cy - s * .78);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(cx, cy + s); ctx.lineTo(cx, cy - s * .94); ctx.strokeStyle = "rgba(240,246,230,.8)"; ctx.stroke();
      ctx.restore();
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, hh);
      mask = [];
      for (var y = 0; y < rows; y++) {
        mask[y] = [];
        for (var x = 0; x < cols; x++) mask[y][x] = true;
      }
      reveal = [];
      drawn = 0;
    }
    build();
    window.addEventListener("resize", build);

    var down = false, last = null;
    function erase(x, y) {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    function mark(x, y) {
      var gx = Math.floor(x / Wd * cols), gy = Math.floor(y / Hd * rows);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var X = gx + dx, Y = gy + dy;
        if (X < 0 || Y < 0 || X >= cols || Y >= rows) continue;
        if (!reveal[Y]) reveal[Y] = [];
        if (!reveal[Y][X]) {
          reveal[Y][X] = true; drawn++;
          if (!drawn || true) {
            var pct = Math.round(drawn / (cols * rows) * 100);
            stat.innerHTML = "已拓 <b>" + Math.min(100, pct * 3) + "</b>%";
          }
        }
      }
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener("pointerdown", function (e) { down = true; last = pos(e); cv.setPointerCapture(e.pointerId); erase(last.x, last.y); mark(last.x, last.y); });
    cv.addEventListener("pointermove", function (e) {
      if (!down) return;
      var p = pos(e);
      var steps = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 8);
      for (var i = 0; i < steps; i++) {
        var t = i / Math.max(1, steps);
        erase(last.x + (p.x - last.x) * t, last.y + (p.y - last.y) * t);
        mark(last.x + (p.x - last.x) * t, last.y + (p.y - last.y) * t);
      }
      last = p;
    });
    cv.addEventListener("pointerup", function () { down = false; });
    again.addEventListener("click", build);
  };

  /* ---------------------------------------------------------------- birds */
  W.birds = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var cv = h("canvas", "w-birds");
    var row = h("div", "w-row");
    row.style.marginTop = "10px";
    var stat = h("span", "w-stat", "候鸟 <b>36</b> 只");
    row.appendChild(stat);
    row.appendChild(h("span", "w-hint", "点一下水面，候鸟会绕过来。"));
    wrap.appendChild(cv); wrap.appendChild(row);
    stage.appendChild(wrap);

    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var birds = [], Wd = 0, Hd = 0, raf = 0, mx = -999, my = -999, t0 = performance.now();
    function size() {
      Wd = cv.clientWidth; Hd = cv.clientHeight;
      cv.width = Wd * dpr; cv.height = Hd * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      birds = [];
      for (var i = 0; i < 36; i++) birds.push({ x: Math.random() * Wd, y: 20 + Math.random() * (Hd - 70), vx: .3 + Math.random() * .5, vy: (Math.random() - .5) * .3, p: Math.random() * 6.28 });
    }
    size(); window.addEventListener("resize", size);

    function draw(t) {
      ctx.clearRect(0, 0, Wd, Hd);
      var sunX = Wd * .78, sunY = Hd * .26;
      var g = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Hd * .5);
      g.addColorStop(0, "rgba(255,236,196,.85)"); g.addColorStop(.35, "rgba(255,222,170,.25)"); g.addColorStop(1, "rgba(255,222,170,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, Hd);
      ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,241,210,.9)"; ctx.fill();

      ctx.strokeStyle = "rgba(60,80,70,.55)"; ctx.lineWidth = 1.1;
      birds.forEach(function (b) {
        var dx = mx - b.x, dy = my - b.y, d = Math.hypot(dx, dy);
        if (d < 160) { b.vx += dx / d * .012; b.vy += dy / d * .012; }
        b.vx += (Math.random() - .5) * .02; b.vy += (Math.random() - .5) * .02;
        var sp = Math.hypot(b.vx, b.vy), maxS = 2.2;
        if (sp > maxS) { b.vx *= maxS / sp; b.vy *= maxS / sp; }
        b.vx *= .995; b.vy *= .995;
        if (b.vx < .18) b.vx = .18;
        b.x += b.vx; b.y += b.vy;
        if (b.x > Wd + 20) { b.x = -10; b.y = 20 + Math.random() * (Hd - 70); }
        if (b.y < 10) b.y = 10; if (b.y > Hd - 30) b.y = Hd - 30;
        var flap = Math.sin(t * .006 + b.p) * 3;
        ctx.beginPath();
        ctx.moveTo(b.x - 6, b.y + flap);
        ctx.quadraticCurveTo(b.x - 2, b.y - 2, b.x, b.y);
        ctx.quadraticCurveTo(b.x + 2, b.y - 2, b.x + 6, b.y + flap);
        ctx.stroke();
      });
      ctx.strokeStyle = "rgba(40,60,55,.25)";
      ctx.beginPath(); ctx.moveTo(0, Hd - 22); ctx.lineTo(Wd, Hd - 30); ctx.stroke();
      raf = requestAnimationFrame(draw);
    }
    draw(t0);
    cv.addEventListener("pointerdown", function (e) {
      var r = cv.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
      stat.innerHTML = "候鸟 <b>" + (28 + Math.floor(Math.random() * 18)) + "</b> 只";
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelAnimationFrame(raf); else draw(performance.now());
    });
  };

  /* ------------------------------------------------------------------ run */
  W.run = function (stage, club) {
    stageBox(stage);
    var isFit = club.slug === "fitness";
    var wrap = h("div", "w");
    var nums = h("div", "w-run-nums");
    var dEl = h("div", null, "<b>0</b><span>" + (isFit ? "爆发力" : "距离 m") + "</span>");
    var pEl = h("div", null, "<b>--</b><span>" + (isFit ? "峰值" : "配速") + "</span>");
    var cEl = h("div", null, "<b>0</b><span>" + (isFit ? "组数" : "步数") + "</span>");
    nums.appendChild(dEl); nums.appendChild(pEl); nums.appendChild(cEl);
    var track = h("div", "w-track");
    var line = h("div", "w-track-line");
    var runner = h("div", "w-runner");
    track.appendChild(line); track.appendChild(runner);
    var btn = h("button", "w-run-btn", isFit ? "发力" : "开始跑");
    var msg = h("div", "w-hint", isFit ? "快速连点，测测你的爆发力。" : "不停点，看能不能跑完一公里。");
    wrap.appendChild(nums); wrap.appendChild(track); wrap.appendChild(btn); wrap.appendChild(msg);
    stage.appendChild(wrap);

    var dist = 0, taps = 0, start = 0;
    btn.addEventListener("click", function () {
      if (!start) start = Date.now();
      taps++;
      dist += 9 + Math.random() * 6;
      var el = (Date.now() - start) / 1000;
      var pace = el > 0 ? (el / (dist / 1000)) : 0;
      dEl.firstChild.textContent = isFit ? Math.round(60 + dist * 0.42) : Math.round(dist);
      pEl.firstChild.textContent = isFit ? "120 kg" : (pace ? Math.floor(pace / 60) + "'" + (Math.floor(pace % 60) + "").padStart(2, "0") + '"' : "--");
      cEl.firstChild.textContent = taps;
      var pct = Math.min(1, dist / (isFit ? 260 : 1000));
      runner.style.left = (pct * 96) + "%";
      for (var i = 0; i < 2; i++) {
        var f = h("i", "w-foot");
        f.style.left = (pct * 96 - 2 + Math.random() * 3) + "%";
        f.style.bottom = (14 + Math.random() * 8) + "px";
        track.appendChild(f);
        setTimeout(function () { f.style.opacity = "0"; }, 900);
        setTimeout(function () { if (f.parentNode) track.removeChild(f); }, 1600);
      }
      if (dist >= 1000 && !isFit && taps < 9999) { msg.textContent = "一公里达成：" + Math.round(dist) + " 米，共 " + taps + " 步。"; msg.style.color = "var(--accent)"; }
      if (isFit && dist >= 260 && taps < 9999) { msg.textContent = "峰值 120 kg，体测稳了。"; msg.style.color = "var(--accent)"; }
    });
  };

  /* ------------------------------------------------------------------ hit */
  W.hit = function (stage, club) {
    stageBox(stage);
    var balls = { basketball: "🏀", football: "⚽", volleyball: "🏐", badminton: "🏸", pingpong: "🏓" };
    var wrap = h("div", "w");
    var box = h("div", "w-hit");
    var field = h("div", "w-field");
    var ball = h("div", "w-ball", balls[club.slug] || "🏀");
    var zone = h("div", "w-zone");
    var marker = h("div", "w-marker");
    field.appendChild(zone); field.appendChild(marker); field.appendChild(ball);
    var scoreRow = h("div", "w-score");
    var s1 = h("span", null, "命中 <b>0</b>");
    var s2 = h("span", null, "连击 <b>0</b>");
    scoreRow.appendChild(s1); scoreRow.appendChild(s2);
    var meter = h("div", "w-meter");
    box.appendChild(field); box.appendChild(scoreRow); box.appendChild(meter);
    var tip = h("div", "w-hint", "点一下场地，球就会飞出去。");
    box.appendChild(tip);
    wrap.appendChild(box); stage.appendChild(wrap);

    var pos = 0, dir = 1, hits = 0, streak = 0, running = true, raf = 0;
    var zStart = 40, zEnd = 60;
    zone.style.left = zStart + "%"; zone.style.width = (zEnd - zStart) + "%";
    var mi = h("i"); mi.style.left = "0%"; mi.style.width = "0%"; meter.appendChild(mi);

    function loop() {
      pos += dir * 1.9;
      if (pos >= 100) { pos = 100; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      marker.style.left = pos + "%";
      raf = requestAnimationFrame(loop);
    }
    loop();

    field.addEventListener("pointerdown", function () {
      if (!running) return;
      var ok = pos >= zStart && pos <= zEnd;
      if (ok) {
        hits++; streak++;
        ball.classList.add("fly");
        setTimeout(function () { ball.classList.remove("fly"); }, 420);
        field.animate([{ transform: "translateY(2px)" }, { transform: "translateY(-2px)" }, { transform: "translateY(0)" }], { duration: 220 });
        tip.textContent = pick(["好球！", "漂亮！", "这一下很稳。", "再来一个。"]);
      } else {
        streak = 0;
        tip.textContent = pos < zStart ? "早了一点。" : "晚了一拍。";
      }
      s1.innerHTML = "命中 <b>" + hits + "</b>";
      s2.innerHTML = "连击 <b>" + streak + "</b>";
      mi.style.left = "0%"; mi.style.width = Math.min(100, hits * 6) + "%";
      zStart = 34 + Math.random() * 22; zEnd = zStart + 14 + Math.random() * 8;
      zone.style.left = zStart + "%"; zone.style.width = (zEnd - zStart) + "%";
    });
    field.style.cursor = "pointer";
  };

  /* -------------------------------------------------------------- balance */
  W.balance = function (stage, club) {
    stageBox(stage);
    var isDebate = club.slug === "debate";
    var wrap = h("div", "w");
    var box = h("div", "w-balance");
    var stmt = h("div", "w-say", isDebate ? "「短视频让人变笨」——你站哪边？" : "「法不容情」还是「法亦有情」？");
    var beamBox = h("div", "w-beam-box");
    var beam = h("div", "w-beam");
    var panL = h("div", "w-pan l", isDebate ? "正" : "法");
    var panR = h("div", "w-pan r", isDebate ? "反" : "情");
    beam.appendChild(panL); beam.appendChild(panR);
    beamBox.appendChild(beam);
    var choices = h("div", "w-choices");
    var c1 = h("button", "w-choice", isDebate ? "正方：确实，注意力被切碎了" : "法：规则先于人情");
    var c2 = h("button", "w-choice", isDebate ? "反方：工具而已，看怎么用" : "情：裁判也要看见人");
    choices.appendChild(c1); choices.appendChild(c2);
    var verdict = h("div", "w-verdict", "");
    box.appendChild(stmt); box.appendChild(beamBox); box.appendChild(choices); box.appendChild(verdict);
    wrap.appendChild(box); stage.appendChild(wrap);

    var tilt = 0;
    function lean(v) {
      tilt = tilt * .5 + v * .5;
      beam.style.setProperty("--tilt", tilt.toFixed(1) + "deg");
      panL.style.transform = "rotate(" + (-tilt).toFixed(1) + "deg)";
      panR.style.transform = "rotate(" + (-tilt).toFixed(1) + "deg)";
    }
    c1.addEventListener("click", function () {
      lean(-9);
      verdict.textContent = isDebate ? "你选择了正方。对方辩友正在组织反驳——这正是辩论开始的地方。" : "你选择了「法」。但法条背后，也写着人的处境。";
    });
    c2.addEventListener("click", function () {
      lean(9);
      verdict.textContent = isDebate ? "你选择了反方。请给出你的第一个例证，三分钟计时开始。" : "你选择了「情」。但情若没有尺度，就成了另一重不公。";
    });
    lean(0);
  };

  /* ---------------------------------------------------------------- poem */
  W.poem = function (stage, club) {
    stageBox(stage);
    var wrap = h("div", "w");
    var box = h("div", "w-poem");
    var pool = ["南湖", "晚风", "银杏", "走廊", "耳机", "六月", "操场", "灯", "未寄出的信", "我们", "潮湿", "安静", "把", "等", "很轻", "跑", "图书馆", "雨"];
    var lines = [[], [], []];
    var cur = 0;
    var linesEl = h("div", "w-poem-lines");
    var wordsEl = h("div", "w-words");
    var row = h("div", "w-row");
    var shuffle = h("button", "w-btn", "换一批词");
    var copy = h("button", "w-btn solid", "抄下来");
    row.appendChild(shuffle); row.appendChild(copy);
    box.appendChild(linesEl); box.appendChild(wordsEl); box.appendChild(row);
    wrap.appendChild(box); stage.appendChild(wrap);

    function renderLines() {
      linesEl.innerHTML = "";
      lines.forEach(function (ln, i) {
        var l = h("div", "w-poem-line");
        l.appendChild(h("i", null, "0" + (i + 1)));
        ln.forEach(function (w) {
          var b = h("button", "w-word", w);
          b.addEventListener("click", function () { ln.splice(ln.indexOf(w), 1); renderLines(); });
          l.appendChild(b);
        });
        if (i === cur) {
          var caret = h("span", null, "▍");
          caret.style.cssText = "color:var(--accent);animation:blink 1s steps(1) infinite";
          l.appendChild(caret);
        }
        linesEl.appendChild(l);
      });
    }
    function renderWords() {
      wordsEl.innerHTML = "";
      pool.forEach(function (w) {
        var b = h("button", "w-word", w);
        b.addEventListener("click", function () {
          if (lines[cur].length >= 5) { cur = (cur + 1) % 3; }
          lines[cur].push(w);
          renderLines();
        });
        wordsEl.appendChild(b);
      });
    }
    shuffle.addEventListener("click", function () {
      pool = pool.sort(function () { return Math.random() - .5; }).slice(0, 12);
      renderWords();
    });
    copy.addEventListener("click", function () {
      var txt = lines.map(function (l) { return l.join(""); }).join("\n");
      if (!txt.trim()) { window.HL.toast("先拼一句吧"); return; }
      window.HL.copyText(txt);
      window.HL.toast("已复制，去发给那个谁");
    });
    renderLines(); renderWords();
  };
})();
