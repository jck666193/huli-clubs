/* ==========================================================================
   app.js — shared behaviour: nav, reveal, door stack, QR modal, roster filter
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  var HL = window.HL = window.HL || {};
  HL.h = h; HL.pick = pick; HL.clamp = clamp; HL.$ = $; HL.$ = $;

  /* ---------- audio: one shared context, unlocked on first touch ------- */
  var AC = null;
  HL.audio = function () {
    try {
      if (!AC) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        AC = new Ctor();
      }
      if (AC.state === "suspended" && AC.resume) AC.resume();
      return AC;
    } catch (e) { return null; }
  };
  HL.chime = function (freq, dur, gain) {
    var ac = HL.audio();
    if (!ac) return false;
    try {
      var t = ac.currentTime;
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = freq || 660;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.6));
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + (dur || 0.6) + 0.05);
      return true;
    } catch (e) { return false; }
  };
  HL.speak = function (text, lang) {
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang || "zh-CN"; u.rate = 0.9; u.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  };
  document.addEventListener("pointerdown", function () { HL.audio(); }, { passive: true });
  document.addEventListener("touchstart", function () { HL.audio(); }, { passive: true });

  /* ---------- toast ----------------------------------------------------- */
  var toastEl = null, toastT = 0;
  HL.toast = function (msg) {
    if (!toastEl) { toastEl = h("div", "toast"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1900);
  };

  /* ---------- error banner (dev aid) ------------------------------------ */
  window.addEventListener("error", function (e) {
    var b = $(".err-banner");
    if (!b) { b = h("div", "err-banner"); document.body.appendChild(b); }
    b.style.display = "block";
    b.textContent = "JS: " + (e.message || "error") + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno;
  });

  /* ---------- nav ------------------------------------------------------- */
  var nav = $(".nav");
  if (nav && !nav.classList.contains("nav-home")) {
    var onScroll = function () {
      if (window.scrollY > 8) nav.classList.add("is-scrolled"); else nav.classList.remove("is-scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- reveal ---------------------------------------------------- */
  var reveals = $$(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
        });
      }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  /* ---------- the six doors --------------------------------------------- */
  var stack = $("#stack");
  if (stack) {
    var doors = $$(".door", stack).slice();
    var dots = $$("#stackDots i");
    var front = 0;
    var n = doors.length;

    function layout() {
      doors.forEach(function (d, idx) {
        var pos = (idx - front + n) % n;
        if (pos > 3) {
          d.style.setProperty("--i", 4);
          d.style.opacity = "0";
          d.style.pointerEvents = "none";
        } else {
          d.style.setProperty("--i", pos);
          d.style.opacity = pos === 0 ? "1" : (0.9 - pos * 0.16).toFixed(2);
          d.style.pointerEvents = "none";
        }
        d.classList.toggle("is-front", pos === 0);
        if (pos === 0) d.style.pointerEvents = "auto";
        d.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
      });
      dots.forEach(function (dot, i) { dot.classList.toggle("on", i === front); });
    }
    function cycle(dir) {
      front = (front + dir + n) % n;
      layout();
    }
    layout();

    var dragX = null, moved = false;
    stack.addEventListener("pointerdown", function (e) {
      dragX = e.clientX; moved = false; stack.setPointerCapture(e.pointerId);
    });
    stack.addEventListener("pointermove", function (e) {
      if (dragX === null) return;
      var dx = e.clientX - dragX;
      if (Math.abs(dx) > 6) moved = true;
      stack.style.transform = "rotateY(" + (dx * 0.04) + "deg)";
    });
    function endDrag(e) {
      if (dragX === null) return;
      var dx = e.clientX - dragX;
      stack.style.transform = "";
      dragX = null;
      if (Math.abs(dx) > 48) cycle(dx < 0 ? 1 : -1);
    }
    stack.addEventListener("pointerup", endDrag);
    stack.addEventListener("pointercancel", function () { dragX = null; stack.style.transform = ""; });

    doors.forEach(function (d) {
      d.addEventListener("click", function () {
        if (moved) return;
        var href = d.getAttribute("data-href");
        if (href) location.href = href;
      });
    });

    var prev = $("#stackPrev"), next = $("#stackNext");
    if (prev) prev.addEventListener("click", function () { cycle(-1); });
    if (next) next.addEventListener("click", function () { cycle(1); });
  }

  /* ---------- QR -------------------------------------------------------- */
  var CFG = window.HL_CONFIG || { base: "" };
  function pageURL() {
    var href = location.href.split("#")[0].split("?")[0];
    var from = "";
    try { from = new URLSearchParams(location.search).get("from") || ""; } catch (e) {}
    if (CFG.base) {
      var name = href.substring(href.lastIndexOf("/") + 1) || "index.html";
      href = CFG.base.replace(/\/+$/, "") + "/" + name;
    }
    return href + (from ? (href.indexOf("?") >= 0 ? "&" : "?") + "from=" + encodeURIComponent(from) : "");
  }
  HL.pageURL = pageURL;
  HL.localKind = function () {
    if (location.protocol === "file:") return "file";
    var h = location.hostname;
    if (!h || h === "localhost" || h === "0.0.0.0" || h === "::1" || h.indexOf("127.") === 0) return "loop";
    if (h.indexOf("192.168.") === 0 || h.indexOf("10.") === 0 || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return "lan";
    return "";
  };
  HL.isLocal = function () { return HL.localKind() !== ""; };

  function qrNode(text, cell) {
    var box = h("div", "qr-inner");
    try {
      var q = qrcode(0, "M");
      q.addData(text, "Byte");
      q.make();
      box.innerHTML = q.createImgTag(cell || 6, 0);
      var img = box.querySelector("img");
      if (img) {
        img.alt = "打开链接的二维码";
        img.style.width = "100%"; img.style.height = "100%";
        /* convert the GIF into a PNG so WeChat long-press recognises it reliably */
        img.onload = function () {
          if (img.dataset.png) return;
          img.dataset.png = "1";
          try {
            var c = document.createElement("canvas");
            c.width = img.naturalWidth; c.height = img.naturalHeight;
            var cx = c.getContext("2d");
            cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height);
            cx.drawImage(img, 0, 0);
            img.src = c.toDataURL("image/png");
          } catch (e) {}
        };
      }
    } catch (err) {
      box.textContent = "二维码生成失败";
    }
    return box;
  }
  HL.qrNode = qrNode;

  var modal = null;
  function buildModal() {
    if (modal) return modal;
    modal = h("div", "modal");
    modal.id = "qrModal";
    modal.innerHTML =
      '<div class="modal-card">' +
      '<button class="modal-close" aria-label="关闭">×</button>' +
      '<h3 id="qrTitle">扫码打开</h3>' +
      '<p>在微信里长按二维码即可识别</p>' +
      '<p class="modal-warn" id="qrWarn" style="display:none;color:#B3261E;font-size:11.5px;line-height:1.7;margin:6px 0 0">当前是本地预览地址，手机扫码打不开。部署到公网后，二维码会自动变成公网链接。</p>' +
      '<div class="modal-qr" id="qrBox"></div>' +
      '<p class="modal-url" id="qrURL"></p>' +
      '<div class="w-row" style="justify-content:center;margin-top:14px">' +
      '<button class="w-btn solid" id="qrCopy">复制链接</button>' +
      "</div></div>";
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.classList.contains("modal-close")) closeModal();
    });
    $("#qrCopy").addEventListener("click", function () {
      var t = $("#qrURL").textContent;
      copyText(t);
    });
    return modal;
  }
  function closeModal() { modal.classList.remove("is-on"); document.body.style.overflow = ""; }
  HL.openQR = function (title) {
    buildModal();
    var url = pageURL();
    $("#qrTitle").textContent = title || "扫码打开这一页";
    $("#qrBox").innerHTML = "";
    $("#qrBox").appendChild(qrNode(url, 6));
    $("#qrURL").textContent = url;
    var warn = $("#qrWarn");
    if (warn) {
      var kind = HL.localKind();
      warn.style.display = kind ? "block" : "none";
      if (kind === "lan") warn.textContent = "当前是局域网地址：同一 Wi-Fi 下的手机能打开，换到别的网络就打不开了。正式分享前，请先部署到公网。";
      else if (kind === "file") warn.textContent = "当前是本地文件（file://），手机扫码打不开。部署到公网后，二维码会自动变成公网链接。";
      else warn.textContent = "当前是本机地址（127.0.0.1），手机扫码打不开。部署到公网后，二维码会自动变成公网链接。";
    }
    modal.classList.add("is-on");
    document.body.style.overflow = "hidden";
  };

  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { HL.toast("链接已复制"); }, fallback);
    } else fallback();
    function fallback() {
      var ta = h("textarea");
      ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); HL.toast("链接已复制"); } catch (e) { HL.toast("复制失败，请长按二维码"); }
      document.body.removeChild(ta);
    }
  }
  HL.copyText = copyText;

  $$("[data-qr]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-qr-title") || "扫码打开这一页";
      HL.openQR(t);
    });
  });
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () { copyText(b.getAttribute("data-copy")); });
  });

  /* ---------- roster filter -------------------------------------------- */
  var roster = $("#roster");
  if (roster) {
    var cards = $$(".roster-card", roster);
    var chips = $$("[data-filter]");
    var input = $("#rosterSearch");
    var empty = $("#rosterEmpty");
    var state = { cat: "all", q: "" };

    function apply() {
      var shown = 0;
      cards.forEach(function (c) {
        var catOK = state.cat === "all" || c.getAttribute("data-cat") === state.cat;
        var q = state.q.trim().toLowerCase();
        var text = (c.getAttribute("data-text") || "").toLowerCase();
        var qOK = !q || text.indexOf(q) >= 0;
        var on = catOK && qOK;
        c.style.display = on ? "" : "none";
        if (on) shown++;
      });
      if (empty) empty.style.display = shown ? "none" : "block";
      var cnt = $("#rosterCount");
      if (cnt) cnt.textContent = shown;
    }
    chips.forEach(function (ch) {
      ch.addEventListener("click", function () {
        chips.forEach(function (x) { x.classList.remove("is-on"); });
        ch.classList.add("is-on");
        state.cat = ch.getAttribute("data-filter");
        apply();
      });
    });
    if (input) input.addEventListener("input", function () { state.q = input.value; apply(); });
    apply();
  }

  /* ---------- inline QR boxes ------------------------------------------- */
  $$("[data-qr-inline]").forEach(function (box) {
    if (box.childElementCount) return;
    box.appendChild(qrNode(pageURL(), 4));
  });


  /* ---------- share poster --------------------------------------------- */
  var PF = '"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif';
  var PFS = '"Songti SC","STSong","SimSun",serif';

  function qrDataURL(text) {
    var q = qrcode(0, "M");
    q.addData(text, "Byte");
    q.make();
    return q.createDataURL(8, 0);
  }

  function wrapBy(ctx, text, max) {
    var out = [], cur = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ctx.measureText(cur + ch).width > max && cur) { out.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  }

  HL.makePoster = function (cfg) {
    return new Promise(function (resolve) {
      var W = 1080, H = 1440, M = 84;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      var ink = cfg.ink || "#15120F";
      var muted = cfg.muted || "#6C6459";
      var accent = cfg.accent || "#C0392B";
      var bg = cfg.bg || "#F5F1E8";

      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = accent; g.fillRect(0, 0, W, 16);

      g.save();
      g.globalAlpha = 0.055;
      g.fillStyle = accent;
      g.font = "700 560px " + PFS;
      g.textAlign = "right";
      g.fillText(cfg.glyph || "湖", W - 30, 780);
      g.restore();

      g.textAlign = "left";
      g.fillStyle = muted;
      g.font = "500 25px " + PF;
      g.fillText(cfg.kicker || "湖南理工大学 · 2026 社团名册", M, 122);

      g.fillStyle = ink;
      g.font = "800 94px " + PF;
      var titleLines = wrapBy(g, cfg.title || "", W - M * 2).slice(0, 3);
      var y = 262;
      titleLines.forEach(function (ln) { g.fillText(ln, M, y); y += 108; });

      if (cfg.sub) {
        g.fillStyle = accent;
        g.font = "500 40px " + PF;
        var subLines = wrapBy(g, cfg.sub, W - M * 2).slice(0, 2);
        y += 4;
        subLines.forEach(function (ln) { g.fillText(ln, M, y); y += 56; });
      }

      y += 26;
      g.strokeStyle = "rgba(21,18,15,.18)";
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(M, y); g.lineTo(W - M, y); g.stroke();
      y += 54;

      if (cfg.meta) {
        g.fillStyle = muted;
        g.font = "400 27px " + PF;
        var metaLines = wrapBy(g, cfg.meta, W - M * 2).slice(0, 3);
        metaLines.forEach(function (ln) { g.fillText(ln, M, y); y += 42; });
      }

      if (cfg.tags && cfg.tags.length) {
        y += 18;
        g.font = "500 26px " + PF;
        var tx = M;
        cfg.tags.slice(0, 4).forEach(function (t) {
          var tw = g.measureText(t).width + 40;
          if (tx + tw > W - M) return;
          g.strokeStyle = "rgba(21,18,15,.22)";
          g.lineWidth = 1.5;
          g.beginPath();
          if (g.roundRect) g.roundRect(tx, y - 30, tw, 46, 23); else g.rect(tx, y - 30, tw, 46);
          g.stroke();
          g.fillStyle = muted;
          g.fillText(t, tx + 20, y + 2);
          tx += tw + 14;
        });
        y += 60;
      }

      var qs = 296, qx = M, qy = H - 296 - 196;
      g.fillStyle = "#fff";
      g.fillRect(qx - 14, qy - 14, qs + 28, qs + 28);
      g.strokeStyle = "rgba(21,18,15,.12)";
      g.lineWidth = 1;
      g.strokeRect(qx - 14, qy - 14, qs + 28, qs + 28);

      g.fillStyle = ink;
      g.font = "700 36px " + PF;
      g.fillText("扫码打开这一页", qx + qs + 44, qy + 96);
      g.fillStyle = muted;
      g.font = "400 22px " + PF;
      var urlLines = wrapBy(g, (cfg.url || "").replace(/^https?:\/\//, ""), W - (qx + qs + 44) - M).slice(0, 3);
      urlLines.forEach(function (ln, i) { g.fillText(ln, qx + qs + 44, qy + 148 + i * 32); });

      g.fillStyle = muted;
      g.font = "400 23px " + PF;
      g.fillText("湖南理工大学学生社团管理中心 · 2026", M, H - 92);

      g.fillStyle = accent;
      g.fillRect(0, H - 44, W, 44);

      var img = new Image();
      img.onload = function () {
        g.drawImage(img, qx, qy, qs, qs);
        resolve(cv.toDataURL("image/png"));
      };
      img.onerror = function () { resolve(cv.toDataURL("image/png")); };
      img.src = qrDataURL(cfg.url || pageURL());
    });
  };

  var posterModal = null;
  HL.openPoster = function (cfg) {
    if (!posterModal) {
      posterModal = h("div", "modal");
      posterModal.id = "posterModal";
      posterModal.innerHTML =
        '<div class="modal-card" style="max-width:430px">' +
        '<button class="modal-close" aria-label="关闭">×</button>' +
        '<h3>分享海报</h3>' +
        '<p>在微信里长按图片保存，或点下面的下载</p>' +
        '<div id="posterBox" style="margin:14px 0"><p class="w-hint">正在生成…</p></div>' +
        '<a class="w-btn solid" id="posterDl" download="huli-club.png" style="display:inline-block">下载图片</a>' +
        "</div>";
      document.body.appendChild(posterModal);
      posterModal.addEventListener("click", function (e) {
        if (e.target === posterModal || e.target.classList.contains("modal-close")) {
          posterModal.classList.remove("is-on");
          document.body.style.overflow = "";
        }
      });
    }
    posterModal.classList.add("is-on");
    document.body.style.overflow = "hidden";
    var box = $("#posterBox");
    box.innerHTML = '<p class="w-hint">正在生成…</p>';
    HL.makePoster(cfg).then(function (url) {
      box.innerHTML = "";
      var img = h("img", "poster-img");
      img.src = url;
      img.alt = "分享海报";
      box.appendChild(img);
      var dl = $("#posterDl");
      dl.href = url;
      dl.setAttribute("download", (cfg.file || "huli-club") + ".png");
    });
  };

  $$("[data-poster]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      HL.openPoster({
        title: btn.getAttribute("data-p-title") || document.title,
        sub: btn.getAttribute("data-p-sub") || "",
        meta: btn.getAttribute("data-p-meta") || "",
        tags: (btn.getAttribute("data-p-tags") || "").split("|").filter(Boolean),
        accent: btn.getAttribute("data-p-accent") || "",
        glyph: btn.getAttribute("data-p-glyph") || "",
        kicker: btn.getAttribute("data-p-kicker") || "",
        file: btn.getAttribute("data-p-file") || "huli-club"
      });
    });
  });

  /* ---------- share / scroll helpers ------------------------------------ */
  $$("[data-share]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-share") || document.title;
      if (navigator.share) {
        navigator.share({ title: t, url: pageURL() }).catch(function () {});
      } else {
        copyText(pageURL());
      }
    });
  });
})();
