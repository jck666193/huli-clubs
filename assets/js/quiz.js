/* quiz.js — five questions, three doors */
(function () {
  "use strict";
  var root = document.getElementById("quizRoot");
  if (!root) return;
  var bar = document.getElementById("quizBar");
  var counter = document.getElementById("quizCount");
  var data = window.SITE_DATA;

  var QS = [
    { q: "周末的下午，你最想做什么？", o: [
      ["去球场出一身汗", { ty: 3 }, ["热血", "出汗"]],
      ["找个安静的地方写字、画画", { wh: 2, xk: 1 }, ["静心", "创作"]],
      ["和不同国家的人聊聊天", { gj: 3 }, ["跨文化", "外语"]],
      ["去做一件对别人有用的事", { zy: 3 }, ["公益", "志愿"]]
    ]},
    { q: "你希望社团给你什么？", o: [
      ["一项能拿得出手的技能", { xk: 2, wh: 1 }, ["技能", "竞赛"]],
      ["一群能一起疯的人", { ty: 2, wh: 2 }, ["团队", "热血"]],
      ["一个能表达自己的舞台", { wh: 3 }, ["舞台", "表达"]],
      ["一种「我在参与改变」的感觉", { zy: 2, sz: 2 }, ["公益", "思辨"]]
    ]},
    { q: "拿到一个陌生任务，你的第一反应是？", o: [
      ["先查资料，列个框架", { xk: 3 }, ["学习", "数据"]],
      ["先上手试，错了再改", { ty: 2, wh: 1 }, ["动手", "实践"]],
      ["先找人聊聊，听听别人怎么想", { zy: 2, gj: 2 }, ["交流", "社交"]],
      ["先想清楚它该不该做", { sz: 3 }, ["理论", "思辨"]]
    ]},
    { q: "你的表达欲有多强？", o: [
      ["很强，话筒递给我", { wh: 3 }, ["舞台", "表达"]],
      ["一般，但作品会说话", { wh: 1, xk: 2 }, ["创作", "作品"]],
      ["更喜欢听，偶尔补一句", { sz: 1, zy: 1, xk: 1 }, ["倾听", "观察"]],
      ["用行动表达", { ty: 2, zy: 2 }, ["行动", "实践"]]
    ]},
    { q: "四年后，你希望留下什么？", o: [
      ["一块奖牌，或者一个好身体", { ty: 3 }, ["比赛", "运动"]],
      ["一门手艺，或者一件作品", { wh: 3 }, ["创作", "手作"]],
      ["一份漂亮的履历", { xk: 3 }, ["竞赛", "技能"]],
      ["一些被记住的善意", { zy: 3 }, ["公益", "温暖"]]
    ]}
  ];

  var SYN = {
    "创作": ["创作", "绘画", "写作", "设计", "二次创作", "手作"],
    "技能": ["竞赛", "技术", "软件", "实验", "教学"],
    "团队": ["团队", "联赛", "协作", "球类"],
    "公益": ["公益", "志愿", "科普", "疗愈"],
    "舞台": ["舞台", "演出", "表演", "主持", "戏剧"],
    "静心": ["静心", "安静", "书法", "读书"],
    "表达": ["表达", "主持", "朗诵", "演讲", "辩论"],
    "数据": ["数据", "科学训练", "调研", "商科"],
    "动手": ["动手", "手作", "模型", "维修", "实验"],
    "理论": ["理论", "论文", "读书", "时政"],
    "交流": ["交流", "跨文化", "外语", "口语", "分享"],
    "比赛": ["比赛", "竞赛", "联赛", "马拉松"],
    "运动": ["球类", "跑步", "体能", "夜跑", "挥拍"],
    "观察": ["观察", "自然", "观鸟", "记录", "采风"],
    "温暖": ["公益", "敬老", "疗愈", "心理"],
    "热血": ["热血", "比赛", "团队", "联赛"],
    "出汗": ["出汗", "挥拍", "奔跑", "训练"],
    "外语": ["外语", "英语", "口语", "留学生"],
    "跨文化": ["跨文化", "留学生", "外语", "分享会"],
    "社交": ["交流", "分享会", "沙龙", "桌游"],
    "学习": ["读书", "答疑", "考研", "科普", "理论"],
    "实践": ["实训", "实验", "动手", "项目", "动手"],
    "手作": ["手作", "书法", "配方", "模型"],
    "作品": ["创作", "写作", "绘画", "设计"],
    "倾听": ["心理", "疗愈", "观察", "读书"],
    "行动": ["志愿", "公益", "动手", "实训"],
    "竞赛": ["竞赛", "比赛", "联赛"],
    "运动": ["球类", "跑步", "体能"]
  };

  var state = { step: 0, answers: [], tags: [] };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function progress() {
    if (bar) bar.style.width = ((state.step) / QS.length * 100) + "%";
    if (counter) counter.textContent = String(Math.min(state.step + 1, QS.length)).padStart(2, "0") + " / " + String(QS.length).padStart(2, "0");
  }

  function render() {
    progress();
    root.innerHTML = "";
    if (state.step >= QS.length) { result(); return; }
    var item = QS[state.step];
    var card = el("div", "q-card");
    card.appendChild(el("div", "q-kicker", "QUESTION " + String(state.step + 1).padStart(2, "0")));
    card.appendChild(el("h2", "q-title", item.q));
    var opts = el("div", "q-options");
    item.o.forEach(function (o, i) {
      var b = el("button", "opt", "<i>" + "ABCD".charAt(i) + "</i><span>" + o[0] + "</span>");
      b.addEventListener("click", function () {
        state.answers[state.step] = i;
        state.tags = state.tags.concat(o[2]);
        state.step++;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    var foot = el("div", "q-foot");
    if (state.step > 0) {
      var back = el("button", "q-back", "← 上一题");
      back.addEventListener("click", function () { state.step--; state.tags = collectTags(state.step); render(); });
      foot.appendChild(back);
    } else {
      foot.appendChild(el("span", null, "凭直觉选，不用想太久"));
    }
    foot.appendChild(el("span", null, "湖南理工大学 · 39 CLUBS"));
    card.appendChild(foot);
    root.appendChild(card);
  }

  function collectTags(until) {
    var t = [];
    for (var i = 0; i < until; i++) {
      var o = QS[i].o[state.answers[i]];
      if (o) t = t.concat(o[2]);
    }
    return t;
  }

  function result() {
    var scores = { gj: 0, sz: 0, ty: 0, wh: 0, xk: 0, zy: 0 };
    for (var i = 0; i < QS.length; i++) {
      var o = QS[i].o[state.answers[i]];
      if (!o) continue;
      Object.keys(o[1]).forEach(function (k) { scores[k] += o[1][k]; });
    }
    var tagSet = state.tags;
    function expand(t) { return SYN[t] ? SYN[t] : [t]; }
    function overlap(club) {
      var n = 0;
      tagSet.forEach(function (t) {
        var list = expand(t);
        if (club.tags.some(function (ct) { return list.indexOf(ct) >= 0; })) n++;
      });
      return n;
    }
    var ranked = data.clubs.map(function (c) {
      return { c: c, s: scores[c.cat] * 10 + overlap(c) * 3.2 + (c.order % 7) * 0.01 };
    }).sort(function (a, b) { return b.s - a.s; });

    var best = {};
    ranked.forEach(function (r) { if (!best[r.c.cat]) best[r.c.cat] = r; });
    var catRank = Object.keys(best).sort(function (a, b) { return best[b].s - best[a].s; });
    var picked = catRank.slice(0, 3).map(function (k) { return best[k]; });
    ranked.forEach(function (r) {
      if (picked.length >= 3) return;
      if (picked.indexOf(r) < 0) picked.push(r);
    });

    root.innerHTML = "";
    var head = el("div", "result-head");
    head.appendChild(el("p", "q-kicker", "YOUR THREE DOORS"));
    head.appendChild(el("h1", "result-title", "先看看这三家"));
    head.appendChild(el("p", "result-sub", "这不是排名，只是你和它们身上的共同点比较多。真正的判断，还是得推门进去。"));
    root.appendChild(head);

    var max = picked[0].s || 1;
    var firstPct = Math.max(58, Math.min(94, Math.round(58 + (picked[0].s / max) * 36)));
    var list = el("div", "match-list");
    picked.forEach(function (r, i) {
      var pct = Math.max(58, Math.min(94, Math.round(58 + (r.s / max) * 36)));
      var card = el("a", "match");
      card.href = "c-" + r.c.slug + ".html";
      var ring = '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="var(--line)" stroke-width="3"/>' +
        '<circle cx="32" cy="32" r="27" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 27).toFixed(1) + '" stroke-dashoffset="' + (2 * Math.PI * 27 * (1 - pct / 100)).toFixed(1) + '"/></svg>';
      var why = "它在「" + r.c.catShort + "」这一类，和你选的方向最接近。";
      var ov = overlap(r.c);
      if (ov >= 2) why = "它身上有 " + ov + " 个标签，正好落在你选的方向里：" + r.c.tags.slice(0, 3).join("、") + "。";
      card.innerHTML = '<div class="match-ring">' + ring + "<span>" + pct + "%</span></div>" +
        "<div><div class=\"match-cat\">" + r.c.catName + "</div>" +
        '<div class="match-name">' + r.c.name + "</div>" +
        '<div class="match-why">' + why + "</div>" +
        '<span class="match-go">翻开这一页 →</span></div>';
      list.appendChild(card);
    });
    root.appendChild(list);

    var actions = el("div", "result-actions");
    var again = el("button", "btn btn-ghost", "再测一次");
    again.addEventListener("click", function () { state = { step: 0, answers: [], tags: [] }; render(); });
    var all = el("a", "btn btn-primary", '看看全部 39 家 <span class="arrow">→</span>');
    all.href = "clubs.html";
    actions.appendChild(all); actions.appendChild(again);
    var posterBtn = el("button", "btn btn-ghost", "生成结果海报");
    posterBtn.addEventListener("click", function () {
      if (!window.HL || !HL.openPoster) return;
      var top = picked[0].c;
      var base = location.href.split("#")[0].replace(/[^\/]*$/, "");
      HL.openPoster({
        title: top.name,
        sub: "匹配度 " + firstPct + "% · " + top.catShort,
        meta: top.tagline + "（" + top.oneLiner + "）",
        tags: top.tags,
        glyph: "",
        kicker: "湖理社团匹配测试 · 我的结果",
        url: base + "c-" + top.slug + ".html",
        file: "huli-match"
      });
    });
    actions.appendChild(posterBtn);
    root.appendChild(actions);
    if (bar) bar.style.width = "100%";
    if (counter) counter.textContent = "完成";
  }

  render();
})();
