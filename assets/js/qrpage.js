/* qrpage.js — the poster page */
(function () {
  "use strict";
  var box = document.getElementById("qrBig");
  if (!box) return;
  var params = new URLSearchParams(location.search);
  var u = params.get("u") || (window.HL ? HL.pageURL() : location.href);
  if (u && u.indexOf("qr.html") >= 0) u = u.replace(/qr\.html.*$/, "index.html");
  var node = HL.qrNode(u, 7);
  box.appendChild(node);
  document.getElementById("qrURLText").textContent = u;
  var kind = HL.localKind ? HL.localKind() : "";
  if (kind) {
    var w = document.createElement("p");
    w.className = "qr-tip qr-warn";
    w.style.color = "#B3261E";
    var msg = kind === "lan"
      ? "这是局域网地址（" + location.hostname + "）：同一 Wi-Fi 下的手机可以打开，换网络就不行。"
      : "这是本机预览地址（" + (location.hostname || "file://") + "）：手机扫码打不开。";
    w.innerHTML = "<b>注意：</b>" + msg + " 把站点部署到公网后，用公网地址打开这一页，或直接在下面粘贴公网地址生成二维码。";
    box.parentNode.insertBefore(w, box.nextSibling);
  }
  var copy = document.getElementById("qrCopy");
  if (copy) copy.addEventListener("click", function () { HL.copyText(u); });

  var input = document.getElementById("qrInput");
  var make = document.getElementById("qrMake");
  function rebuild(target) {
    if (!target || target.indexOf("http") !== 0) { HL.toast("请粘贴完整的 http(s) 地址"); return; }
    u = target.replace(/\s/g, "");
    box.innerHTML = "";
    box.appendChild(HL.qrNode(u, 7));
    document.getElementById("qrURLText").textContent = u;
    var w = document.querySelector(".qr-warn");
    if (w) w.remove();
    HL.toast("二维码已更新");
  }
  if (make) make.addEventListener("click", function () { rebuild(input.value.trim()); });
  if (input) input.addEventListener("keydown", function (e) { if (e.key === "Enter") rebuild(input.value.trim()); });
})();
