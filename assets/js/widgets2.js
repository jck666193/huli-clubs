/* ==========================================================================
   widgets2.js — toys 14..27 + mount
   ========================================================================== */
(function () {
  "use strict";
  var W = window.WIDGETS = window.WIDGETS || {};
  var h = window.HL.h, pick = window.HL.pick, clamp = window.HL.clamp;

  /* --------------------------------------------------------------- pixel */
  W.pixel = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-pixel");
    var N = 12;
    var grid = h("div", "w-gridpx");
    var pal = ["#7B4DFF", "#FF6FA8", "#2E5BFF", "#111111", "#E8B23A", "#2FB48C"];
    var color = pal[0], painting = false;
    var cells = [];
    for (var i = 0; i < N * N; i++) {
      var c = h("button", "w-px");
      c.setAttribute("data-i", i);
      grid.appendChild(c); cells.push(c);
    }
    var paletteRow = h("div", "w-palette");
    pal.forEach(function (p, i) {
      var s = h("i", i === 0 ? "on" : "");
      s.style.background = p;
      s.addEventListener("click", function () {
        color = p;
        Array.prototype.forEach.call(paletteRow.children, function (x) { x.classList.remove("on"); });
        s.classList.add("on");
      });
      paletteRow.appendChild(s);
    });
    var row = h("div", "w-row");
    var rnd = h("button", "w-btn", "随机一个");
    var clr = h("button", "w-btn", "清空");
    row.appendChild(rnd); row.appendChild(clr);
    box.appendChild(grid); box.appendChild(paletteRow); box.appendChild(row);
    box.appendChild(h("div", "w-hint", "点或拖动上色，画一个自己的头像。"));
    wrap.appendChild(box); stage.appendChild(wrap);

    function paint(el) {
      if (!el || !el.classList.contains("w-px")) return;
      el.style.background = color;
      el.classList.add("on");
    }
    grid.addEventListener("pointerdown", function (e) { painting = true; paint(e.target); e.preventDefault(); });
    grid.addEventListener("pointermove", function (e) {
      if (!painting) return;
      var el = document.elementFromPoint(e.clientX, e.clientY);
      paint(el);
    });
    window.addEventListener("pointerup", function () { painting = false; });
    clr.addEventListener("click", function () {
      cells.forEach(function (c) { c.style.background = "#fff"; c.classList.remove("on"); });
    });
    rnd.addEventListener("click", function () {
      cells.forEach(function (c) { c.style.background = "#fff"; c.classList.remove("on"); });
      for (var y = 0; y < N; y++) {
        for (var x = 0; x < 6; x++) {
          if (Math.random() < .38) {
            var col = pick(pal);
            var a = cells[y * N + x], b = cells[y * N + (N - 1 - x)];
            a.style.background = col; b.style.background = col;
            a.classList.add("on"); b.classList.add("on");
          }
        }
      }
    });
  };

  /* -------------------------------------------------------------- poster */
  W.poster = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-poster-wrap");
    var p = h("div", "w-poster");
    p.innerHTML = '<div class="ps-grid"></div><div class="ps-dot"></div>' +
      '<div class="ps-en">' + (club.catShort || "CLUB") + ' / HULI 2026</div>' +
      '<div><div class="ps-title">' + (club.short || club.name) + '</div><div class="ps-line">' + (club.tagline || "") + '</div></div>';
    var ctrl = h("div", "w-sliders");
    function slider(label, min, max, val, fn) {
      var row = h("label", "w-slider");
      row.appendChild(h("span", null, label));
      var inp = h("input");
      inp.type = "range"; inp.min = min; inp.max = max; inp.value = val;
      inp.addEventListener("input", function () { fn(+inp.value); });
      row.appendChild(inp);
      var out = h("b", null, val);
      row.appendChild(out);
      inp.addEventListener("input", function () { out.textContent = inp.value; });
      ctrl.appendChild(row);
      return inp;
    }
    var hues = [[20, 40], [200, 320], [280, 40], [0, 180]];
    var hi = 0;
    function theme(i) {
      var hh = hues[i % hues.length];
      var c1 = "hsl(" + hh[0] + ",18%,12%)";
      var c2 = "hsl(" + hh[1] + ",80%,72%)";
      p.style.setProperty("--pc1", c1);
      p.style.setProperty("--pc2", c2);
      p.style.setProperty("--pc3", "hsl(" + ((hh[1] + 180) % 360) + ",70%,55%)");
    }
    theme(0);
    slider("字号", 16, 48, 30, function (v) { p.style.setProperty("--psz", v + "px"); });
    slider("网格", 10, 40, 18, function (v) { p.style.setProperty("--pg", v + "px"); });
    slider("配色", 0, 3, 0, function (v) { theme(v); });
    var row = h("div", "w-row");
    var rnd = h("button", "w-btn solid", "换一版");
    rnd.addEventListener("click", function () {
      hi = (hi + 1) % hues.length;
      theme(hi);
      p.style.setProperty("--psz", (18 + Math.random() * 26).toFixed(0) + "px");
      p.style.setProperty("--pg", (12 + Math.random() * 24).toFixed(0) + "px");
    });
    row.appendChild(rnd);
    ctrl.appendChild(row);
    box.appendChild(p); box.appendChild(ctrl);
    wrap.appendChild(box); stage.appendChild(wrap);
  };

  /* --------------------------------------------------------------- globe */
  W.globe = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-globe-wrap");
    var g = h("div", "w-globe");
    g.innerHTML = '<div class="ring"></div><div class="ring" style="transform:translate(-50%,-50%) rotateX(72deg) rotateY(60deg)"></div>';
    var right = h("div", null, "");
    var greet = h("div", "w-greet", "你好，湖南理工");
    greet.appendChild(h("small", null, "点一个国家，听听它的语言"));
    var langs = h("div", "w-langs");
    var data = [
      ["🇨🇳", "你好，欢迎来湖理", "zh-CN", "中国 · Ni hao"],
      ["🇰🇷", "안녕하세요", "ko-KR", "韩国 · Annyeong"],
      ["🇯🇵", "こんにちは", "ja-JP", "日本 · Konnichiwa"],
      ["🇬🇧", "Hello, nice to meet you", "en-GB", "英国 · Hello"],
      ["🇷🇺", "Привет", "ru-RU", "俄罗斯 · Privet"],
      ["🇪🇬", "مرحبا", "ar-EG", "埃及 · Marhaba"]
    ];
    data.forEach(function (d, i) {
      var b = h("button", "chip", d[0] + " " + d[3].split(" · ")[0]);
      b.addEventListener("click", function () {
        greet.innerHTML = d[1];
        greet.appendChild(h("small", null, d[3]));
        if (window.HL) {
          HL.chime(392 + i * 66, 0.5, 0.12);
          setTimeout(function () { HL.chime(523 + i * 78, 0.5, 0.08); }, 120);
          HL.speak(d[1], d[2]);
        }
      });
      langs.appendChild(b);
    });
    right.appendChild(greet); right.appendChild(langs);
    box.appendChild(g); box.appendChild(right);
    wrap.appendChild(box); stage.appendChild(wrap);
  };

  /* --------------------------------------------------------------- breath */
  W.breath = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-breath");
    var orb = h("div", "w-breath-orb");
    var num = h("span", null, "4");
    orb.appendChild(num);
    var txt = h("div", "w-breath-txt", "吸 4 秒 · 停 7 秒 · 呼 8 秒");
    var btn = h("button", "w-btn solid", "开始一次呼吸");
    box.appendChild(orb); box.appendChild(txt); box.appendChild(btn);
    wrap.appendChild(box); stage.appendChild(wrap);

    var run = 0;
    btn.addEventListener("click", function () {
      run++;
      var my = run;
      if (btn.textContent === "停下来") {
        btn.textContent = "开始一次呼吸";
        orb.className = "w-breath-orb";
        num.textContent = "4";
        return;
      }
      btn.textContent = "停下来";
      phase();
      function phase() {
        if (my !== run) return;
        orb.className = "w-breath-orb in";
        txt.textContent = "吸气……让肩膀落下来";
        count(4, function () {
          if (my !== run) return;
          orb.className = "w-breath-orb hold";
          txt.textContent = "停住……不用用力";
          count(7, function () {
            if (my !== run) return;
            orb.className = "w-breath-orb out";
            txt.textContent = "呼气……比吸气更慢";
            count(8, function () {
              if (my !== run) return;
              orb.className = "w-breath-orb";
              txt.textContent = "完成一次。再来？";
              btn.textContent = "再来一次";
            });
          });
        });
      }
      function count(n, done) {
        var left = n;
        num.textContent = left;
        var t = setInterval(function () {
          if (my !== run) { clearInterval(t); return; }
          left--;
          num.textContent = Math.max(1, left);
          if (left <= 0) { clearInterval(t); done(); }
        }, 1000);
      }
    });
  };

  /* ------------------------------------------------------------- terminal */
  W.terminal = function (stage, club) {
    stage.innerHTML = "";
    var isRepair = club.slug === "repair";
    var wrap = h("div", "w");
    var term = h("div", "w-term");
    var bar = h("div", "w-term-bar");
    wrap.appendChild(term); wrap.appendChild(bar);
    stage.appendChild(wrap);

    function ln(txt, cls) {
      var d = h("div", "ln " + (cls || ""), "");
      term.appendChild(d);
      var i = 0;
      var t = setInterval(function () {
        d.textContent = txt.slice(0, i);
        i++;
        if (i > txt.length) clearInterval(t);
      }, 14);
      term.scrollTop = term.scrollHeight;
    }
    var head = isRepair ? "$ pc-hospital --welcome" : "$ club-computer --init";
    ln(head, "dim");
    setTimeout(function () {
      ln(isRepair ? "> 检测到一台有点卡的电脑，准备免费检修。" : "> 计算机协会在线，今天想学点什么？", "ok");
    }, 420);

    var cmds = isRepair
      ? [["扫描", "扫描中 … C盘 92% / 内存 8G / 风扇转速偏高", "建议：清一下缓存，再吹吹灰。"],
         ["清灰", "拆后盖 → 断电 → 毛刷 → 硅脂（这步要老师傅）", "温度下降 12°C，风扇安静了。"],
         ["重装", "备份桌面 → 制作启动盘 → 装系统 → 装驱动", "系统重装完成，桌面文件一个没丢。"]]
      : [["help", "可用命令：help / scan / build / coffee", "提示：先学会搜索，再学会提问。"],
         ["scan", "扫描本机 … 发现 3 个可以自动化的小任务", "把它们写成脚本，你就省下了今晚。"],
         ["build", "初始化项目 → 写第一行代码 → 跑起来", "报错了？太好了，说明你真的在写。"]];
    cmds.forEach(function (c) {
      var b = h("button", "w-term-btn", c[0]);
      b.addEventListener("click", function () {
        ln("$ " + c[0], "dim");
        setTimeout(function () { ln("> " + c[1]); }, 260);
        setTimeout(function () { ln("> " + c[2], "warn"); }, 900);
      });
      bar.appendChild(b);
    });
  };

  /* ----------------------------------------------------------------- shop */
  W.shop = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-shop");
    var chart = h("div", "w-chart");
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 60");
    svg.setAttribute("preserveAspectRatio", "none");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "var(--accent)");
    path.setAttribute("stroke-width", "1.4");
    path.setAttribute("vector-effect", "non-scaling-stroke");
    var dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("r", "2.4");
    dot.setAttribute("fill", "var(--accent-2)");
    svg.appendChild(path); svg.appendChild(dot);
    chart.appendChild(svg);
    var prow = h("div", "w-price-row");
    var priceLbl = h("span", null, "");
    var revLbl = h("span", null, "");
    prow.appendChild(priceLbl); prow.appendChild(revLbl);
    var range = h("input", "w-range");
    range.type = "range"; range.min = "10"; range.max = "100"; range.value = "39";
    var note = h("div", "w-meter-note", "");
    box.appendChild(chart); box.appendChild(range); box.appendChild(prow); box.appendChild(note);
    wrap.appendChild(box); stage.appendChild(wrap);

    function demand(p) {
      return Math.max(4, 130 - p * 1.15 + 8 * Math.sin(p / 7));
    }
    function render() {
      var p = +range.value;
      var d = demand(p);
      var rev = Math.round(p * d / 10);
      var pts = [];
      for (var x = 10; x <= 100; x += 2) {
        var dd = demand(x);
        pts.push([(x - 10) / 90 * 100, 58 - dd / 130 * 52]);
      }
      var dstr = "M" + pts.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L");
      path.setAttribute("d", dstr);
      var cx = (p - 10) / 90 * 100, cy = 58 - d / 130 * 52;
      dot.setAttribute("cx", cx.toFixed(1)); dot.setAttribute("cy", cy.toFixed(1));
      priceLbl.innerHTML = "定价 <b>" + p + "</b> 元";
      revLbl.innerHTML = "月收入 <b>" + rev + "</b>";
      var comment = p < 25 ? "太便宜了，卖得动但赚不到。" : p < 45 ? "刚刚好，量价平衡。" : p < 70 ? "有点贵，但故事讲得好还能卖。" : "再贵就要滞销了。";
      note.textContent = comment;
    }
    range.addEventListener("input", render);
    render();
  };

  /* ----------------------------------------------------------------- math */
  W.math = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-math");
    var cv = document.createElement("canvas");
    var fnEl = h("div", "w-fn", "");
    var ctrl = h("div", "w-sliders");
    box.appendChild(cv); box.appendChild(fnEl); box.appendChild(ctrl);
    wrap.appendChild(box); stage.appendChild(wrap);

    var a = 1, b = 1, c = 0;
    function slider(name, min, max, step, val, key) {
      var row = h("label", "w-slider");
      row.appendChild(h("span", null, name));
      var inp = h("input"); inp.type = "range"; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
      row.appendChild(inp);
      var out = h("b", null, val); row.appendChild(out);
      inp.addEventListener("input", function () {
        out.textContent = (+inp.value).toFixed(1);
        if (key === "a") a = +inp.value;
        if (key === "b") b = +inp.value;
        if (key === "c") c = +inp.value;
        draw();
      });
      ctrl.appendChild(row);
    }
    slider("振幅", 0.2, 3, 0.1, 1, "a");
    slider("频率", 0.2, 4, 0.1, 1, "b");
    slider("偏移", -1.5, 1.5, 0.1, 0, "c");

    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    function draw() {
      var w = cv.clientWidth, hh = cv.clientHeight;
      if (!w) return;
      cv.width = w * dpr; cv.height = hh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, hh);
      ctx.strokeStyle = "rgba(11,32,39,.1)"; ctx.lineWidth = 1;
      for (var x = 0; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, hh); ctx.stroke(); }
      for (var y = 0; y < hh; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = "rgba(11,32,39,.35)";
      ctx.beginPath(); ctx.moveTo(0, hh / 2); ctx.lineTo(w, hh / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, hh); ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = "#0E7C7B"; ctx.lineWidth = 2;
      for (var px = 0; px <= w; px++) {
        var t = (px / w - .5) * 10;
        var val = a * Math.sin(b * t) + c;
        var py = hh / 2 - val * (hh / 4.2);
        if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      fnEl.textContent = "f(x) = " + a.toFixed(1) + " · sin(" + b.toFixed(1) + "x) " + (c >= 0 ? "+ " : "- ") + Math.abs(c).toFixed(1);
    }
    draw();
    window.addEventListener("resize", draw);
  };

  /* ---------------------------------------------------------------- chalk */
  W.chalk = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-chalk-wrap");
    var cv = document.createElement("canvas");
    cv.className = "w-chalk-canvas";
    var ghost = h("div", "w-chalk-ghost", "今天讲：做一个温柔而坚定的人");
    box.appendChild(cv); box.appendChild(ghost);
    var row = h("div", "w-row");
    row.style.marginTop = "10px";
    var b1 = h("button", "w-btn", "擦黑板");
    var b2 = h("button", "w-btn solid", "换一句");
    row.appendChild(b1); row.appendChild(b2);
    wrap.appendChild(box); wrap.appendChild(row);
    stage.appendChild(wrap);

    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var down = false, last = null;
    function size() {
      var w = cv.clientWidth, hh = cv.clientHeight;
      cv.width = w * dpr; cv.height = hh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); window.addEventListener("resize", size);

    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function stroke(p, q) {
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255,255,255," + (0.3 + Math.random() * 0.55) + ")";
        ctx.lineWidth = 2 + Math.random() * 2.6;
        ctx.moveTo(p.x + (Math.random() - .5) * 3, p.y + (Math.random() - .5) * 3);
        ctx.lineTo(q.x + (Math.random() - .5) * 3, q.y + (Math.random() - .5) * 3);
        ctx.stroke();
      }
    }
    cv.addEventListener("pointerdown", function (e) { down = true; last = pos(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function (e) {
      if (!down) return;
      var p = pos(e);
      var steps = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 4);
      for (var i = 0; i < steps; i++) {
        var t = i / Math.max(1, steps);
        stroke({ x: last.x + (p.x - last.x) * t, y: last.y + (p.y - last.y) * t }, { x: last.x + (p.x - last.x) * (t + 1 / steps), y: last.y + (p.y - last.y) * (t + 1 / steps) });
      }
      last = p;
    });
    cv.addEventListener("pointerup", function () { down = false; });
    b1.addEventListener("click", function () { ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight); });
    b2.addEventListener("click", function () {
      ghost.textContent = "今天讲：" + pick(["做一个温柔而坚定的人", "函数图像的平移", "如何写好一篇教案", "同学们，翻到第 39 页", "先学会提问，再学会回答"]);
    });
  };

  /* ---------------------------------------------------------------- heart */
  W.heart = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-heart");
    var grid = h("div", "w-heart-grid");
    var msg = h("div", "w-heart-msg", "每点亮一颗，就多一位被照顾到的人。");
    var N = 60;
    for (var i = 0; i < N; i++) {
      var b = h("button", "w-hh");
      b.addEventListener("click", function (e) {
        e.currentTarget.classList.toggle("on");
        var on = grid.querySelectorAll(".w-hh.on").length;
        msg.textContent = on === 0 ? "每点亮一颗，就多一位被照顾到的人。" : "已点亮 " + on + " 颗；还有 " + (N - on) + " 个位置。";
        if (on === N) msg.textContent = "全亮了。这大概就是 585 个人一起做一件事的样子。";
      });
      grid.appendChild(b);
    }
    box.appendChild(grid); box.appendChild(msg);
    wrap.appendChild(box); stage.appendChild(wrap);
  };

  /* ----------------------------------------------------------------- beat */
  W.beat = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-beat");
    var lanes = h("div", "w-lanes");
    var laneEls = [];
    for (var i = 0; i < 4; i++) {
      var l = h("div", "w-lane");
      lanes.appendChild(l); laneEls.push(l);
    }
    var hitline = h("div", "w-hitline");
    lanes.appendChild(hitline);
    var pads = h("div", "w-pads");
    var padEls = [];
    for (var j = 0; j < 4; j++) {
      (function (k) {
        var p = h("button", "w-pad", "D F J K".split(" ")[k]);
        p.addEventListener("pointerdown", function () { tap(k); });
        pads.appendChild(p); padEls.push(p);
      })(j);
    }
    var scoreRow = h("div", "w-score");
    var s1 = h("span", null, "节拍 <b>0</b>");
    var s2 = h("span", null, "连击 <b>0</b>");
    scoreRow.appendChild(s1); scoreRow.appendChild(s2);
    box.appendChild(lanes); box.appendChild(pads); box.appendChild(scoreRow);
    wrap.appendChild(box); stage.appendChild(wrap);

    var notes = [], score = 0, streak = 0, last = 0, t0 = performance.now(), running = true;
    function spawn() {
      var lane = Math.floor(Math.random() * 4);
      var el = h("div", "w-note");
      laneEls[lane].appendChild(el);
      notes.push({ lane: lane, el: el, born: performance.now() });
    }
    var spawnT = setInterval(spawn, 640);
    function frame(now) {
      var hh = lanes.clientHeight;
      for (var i = notes.length - 1; i >= 0; i--) {
        var n = notes[i];
        var prog = (now - n.born) / 2400;
        var y = -20 + prog * (hh + 20);
        n.el.style.transform = "translateY(" + y + "px)";
        if (y > hh + 10) { n.el.remove(); notes.splice(i, 1); streak = 0; }
      }
      if (running) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    function tap(lane) {
      var hh = lanes.clientHeight;
      var hitY = hh - 34;
      var best = -1, bestD = 1e9;
      notes.forEach(function (n, i) {
        if (n.lane !== lane) return;
        var prog = (performance.now() - n.born) / 2400;
        var y = -20 + prog * (hh + 20);
        var d = Math.abs(y - hitY);
        if (d < bestD) { bestD = d; best = i; }
      });
      padEls[lane].classList.add("hit");
      setTimeout(function () { padEls[lane].classList.remove("hit"); }, 120);
      if (best >= 0 && bestD < 34) {
        var n = notes[best];
        n.el.classList.add("good");
        setTimeout(function () { n.el.remove(); }, 260);
        notes.splice(best, 1);
        score++; streak++;
        s1.innerHTML = "节拍 <b>" + score + "</b>";
        s2.innerHTML = "连击 <b>" + streak + "</b>";
      }
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { running = false; clearInterval(spawnT); }
    });
  };

  /* ----------------------------------------------------------------- seal */
  W.seal = function (stage, club) {
    stage.innerHTML = "";
    var isCppcc = club.slug === "cppcc";
    var texts = isCppcc
      ? ["关于在南湖沿岸增设夜间照明与慢行步道的提案", "关于在教学楼增设共享雨伞与直饮水的提案", "关于优化校园快递点动线与取件时间的提案", "关于为新生开设「校园生存指南」公开课的提案"]
      : ["读《实践论》：实践、认识、再实践、再认识。", "读《矛盾论》：抓住了主要矛盾，一切问题就迎刃而解。", "读《习近平谈治国理政》：青年要立志做大事。", "读原著，学原文，悟原理。"];
    var wrap = h("div", "w");
    var box = h("div", "w-seal");
    var paper = h("div", "w-paper");
    var txt = h("span", null, texts[0]);
    var stamp = h("div", "w-stamp", isCppcc ? "提<br>案" : "研<br>读");
    paper.appendChild(txt); paper.appendChild(stamp);
    var row = h("div", "w-row");
    var b1 = h("button", "w-btn solid", "盖章");
    var b2 = h("button", "w-btn", "换一条");
    row.appendChild(b1); row.appendChild(b2);
    box.appendChild(paper); box.appendChild(row);
    wrap.appendChild(box); stage.appendChild(wrap);

    var i = 0;
    b1.addEventListener("click", function () {
      stamp.classList.remove("on");
      void stamp.offsetWidth;
      stamp.classList.add("on");
    });
    b2.addEventListener("click", function () {
      i = (i + 1) % texts.length;
      txt.textContent = texts[i];
      stamp.classList.remove("on");
    });
  };

  /* ------------------------------------------------------------- punchline */
  W.punchline = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-punch");
    var setups = ["我室友说他开始健身了", "老师问我为什么迟到", "我妈给我寄了一箱橘子", "社团面试官问我有什么特长", "岳阳的雨下了整整一周", "我在图书馆占了个座"];
    var jokes = ["然后他办了三张健身卡，一张也没去。", "我说路上堵车，他说你走读。", "打开一看，全是皮，说给我补维 C。", "我说我特别能睡，他说那你去生活部。", "我的鞋说它已经学会游泳了。", "结果坐我对面的人，是我室友。"];
    var a = h("div", "w-punch-slot", pick(setups));
    var b = h("div", "w-punch-slot", "——");
    var laugh = h("div", "w-laugh");
    var li = h("i"); laugh.appendChild(li);
    var row = h("div", "w-row");
    var btn = h("button", "w-btn solid", "抖一个包袱");
    var cnt = h("span", "w-stat", "笑声 <b>0</b>");
    row.appendChild(btn); row.appendChild(cnt);
    box.appendChild(a); box.appendChild(b); box.appendChild(laugh); box.appendChild(row);
    box.appendChild(h("div", "w-hint", "铺垫要稳，包袱要脆。点一下，看看今天的效果。"));
    wrap.appendChild(box); stage.appendChild(wrap);

    var n = 0, power = 0;
    btn.addEventListener("click", function () {
      var i = Math.floor(Math.random() * setups.length);
      a.textContent = setups[i];
      b.textContent = jokes[(i + Math.floor(Math.random() * 3)) % jokes.length];
      n++;
      power = clamp(power + 12 + Math.random() * 20, 0, 100);
      li.style.width = power + "%";
      cnt.innerHTML = "笑声 <b>" + n + "</b>";
      b.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "ease-out" });
    });
  };

  /* ----------------------------------------------------------------- word */
  W.word = function (stage, club) {
    stage.innerHTML = "";
    var wrap = h("div", "w");
    var box = h("div", "w-word-wrap");
    var card = h("div", "w-card3d");
    var inner = h("div", "w-card3d-inner");
    var front = h("div", "w-face3d");
    var back = h("div", "w-face3d back");
    inner.appendChild(front); inner.appendChild(back);
    card.appendChild(inner);
    var row = h("div", "w-row");
    var nextBtn = h("button", "w-btn solid", "下一张");
    var cnt = h("span", "w-stat", "1 / 8");
    row.appendChild(nextBtn); row.appendChild(cnt);
    box.appendChild(card); box.appendChild(row);
    box.appendChild(h("div", "w-hint", "点卡片翻面，看看例句。"));
    wrap.appendChild(box); stage.appendChild(wrap);

    var words = [
      ["serendipity", "意外的美好", "Finding this club was pure serendipity."],
      ["breeze", "微风", "A breeze from Nanhu Lake came through the window."],
      ["deadline", "截止日期", "The deadline is Friday, and we are still calm."],
      ["pronounce", "发音", "Can you pronounce this word for me?"],
      ["volunteer", "志愿者", "She volunteers at the wetland every weekend."],
      ["rehearse", "排练", "We rehearse every Tuesday night."],
      ["curious", "好奇的", "Stay curious, ask more questions."],
      ["together", "一起", "We do it better together."]
    ];
    var i = 0;
    function render() {
      front.innerHTML = "<div><b>" + words[i][0] + "</b><small>点击翻面</small></div>";
      back.innerHTML = "<div><b>" + words[i][1] + "</b><small>" + words[i][2] + "</small></div>";
      cnt.textContent = (i + 1) + " / " + words.length;
      card.classList.remove("flip");
    }
    card.addEventListener("click", function () { card.classList.toggle("flip"); });
    nextBtn.addEventListener("click", function () {
      i = (i + 1) % words.length;
      render();
    });
    render();
  };

  /* ----------------------------------------------------------------- mount */
  function mount() {
    var el = document.querySelector("[data-widget]");
    if (!el) return;
    var id = el.getAttribute("data-widget");
    var slug = el.getAttribute("data-slug");
    var club = null;
    if (window.SITE_DATA && window.SITE_DATA.clubs) {
      club = window.SITE_DATA.clubs.filter(function (c) { return c.slug === slug; })[0] || null;
    }
    var stage = el.querySelector(".play-stage");
    var fn = W[id];
    if (!fn || !stage) return;
    try { fn(stage, club || { slug: slug, name: "", short: "", tagline: "" }); }
    catch (err) {
      stage.innerHTML = '<div class="w"><p class="w-hint">这个小玩具正在维修，先看看别的吧。</p></div>';
      if (console && console.error) console.error(err);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
