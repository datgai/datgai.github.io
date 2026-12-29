(function () {
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }
  function link(p, txt, url, cls) {
    var a = el("a", cls, txt);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }
  function chips(p) {
    var d = el("div", "chips");
    (p.tech || []).forEach(function (t) {
      d.appendChild(el("span", "chip", t));
    });
    return d;
  }
  var feat = [],
    rest = [];
  PROJECTS.forEach(function (p) {
    (p.featured !== false && feat.length < 5 ? feat : rest).push(p);
  });
  var st = document.getElementById("stages"),
    pjs = [];
  feat.forEach(function (p, i) {
    var a = el("article", "pj" + (i === 0 ? " active" : "")),
      h = (i * 67 + 20) % 360;
    a.tabIndex = 0;
    a.style.setProperty("--c1", p.c1 || "hsl(" + h + ",85%,55%)");
    a.style.setProperty("--c2", p.c2 || "hsl(" + (h + 50) + ",85%,50%)");
    if (p.image) {
      a.style.backgroundImage =
        'url("' + p.image + '"), linear-gradient(160deg, var(--c1), var(--c2))';
      a.style.backgroundSize = "cover, cover";
      a.style.backgroundPosition = "center, center";
    }
    a.appendChild(el("span", "num", (i < 9 ? "0" : "") + (i + 1)));
    a.appendChild(el("h3", "pt", p.title));
    var d = el("div", "pd");
    if (p.tag) d.appendChild(el("p", "tag", p.tag));
    d.appendChild(el("p", "", p.desc || ""));
    d.appendChild(chips(p));
    if (p.role) d.appendChild(el("p", "", "My role: " + p.role));
    var b = el("div", "btns");
    if (p.url) b.appendChild(link(p, "Visit project \u2192", p.url, "btn"));
    if (p.repo) b.appendChild(link(p, "Source", p.repo, "btn"));
    d.appendChild(b);
    a.appendChild(d);
    st.appendChild(a);
    pjs.push(a);
  });
  if (rest.length) {
    var m = document.getElementById("more"),
      g = el("div", "more");
    m.appendChild(el("h3", "more-h", "More projects"));
    rest.forEach(function (p) {
      var c = el("div", "group in");
      if (p.tag) c.appendChild(el("p", "tag", p.tag));
      c.appendChild(el("h3", "", p.title));
      c.appendChild(el("p", "sub", p.desc || ""));
      c.appendChild(chips(p));
      if (p.url) c.appendChild(link(p, "Visit project \u2192", p.url, "lnk"));
      g.appendChild(c);
    });
    m.appendChild(g);
  }
  function act(p) {
    pjs.forEach(function (x) {
      x.classList.toggle("active", x === p);
      x.setAttribute("aria-expanded", x === p);
    });
  }
  pjs.forEach(function (p) {
    p.setAttribute("aria-expanded", p.classList.contains("active"));
    p.addEventListener("click", function (e) {
      if (!e.target.closest("a")) act(p);
    });
    p.addEventListener("focus", function () {
      act(p);
    });
    p.addEventListener("mouseenter", function () {
      if (matchMedia("(hover:hover)").matches) act(p);
    });
  });
})();
