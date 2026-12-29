(function () {
  var ICONS = SKILLS_DATA.icons,
    D = SKILLS_DATA.skills,
    N = SKILLS_DATA.projectNames,
    C = SKILLS_DATA.categories,
    NS = "http://www.w3.org/2000/svg",
    belts = document.getElementById("belts"),
    info = document.getElementById("info"),
    fx = document.getElementById("fx"),
    els = [],
    sel = -1,
    flt = "*";
  function mk(t, c) {
    var e = document.createElement(t);
    if (c) e.className = c;
    return e;
  }
  function lum(h) {
    return (
      (0.299 * parseInt(h.substr(0, 2), 16) +
        0.587 * parseInt(h.substr(2, 2), 16) +
        0.114 * parseInt(h.substr(4, 2), 16)) /
      255
    );
  }
  function icon(n, big) {
    var w = mk("span", "ic" + (big ? " big" : "")),
      d = ICONS[n];
    if (d) {
      var s = document.createElementNS(NS, "svg"),
        p = document.createElementNS(NS, "path");
      s.setAttribute("viewBox", "0 0 24 24");
      s.setAttribute("aria-hidden", "true");
      p.setAttribute("d", d[0]);
      p.setAttribute("fill", lum(d[1]) < 0.3 ? "#fff" : "#" + d[1]);
      s.appendChild(p);
      w.appendChild(s);
    } else {
      w.classList.add("mono");
      w.textContent = n.replace(/[^A-Za-z]/g, "").slice(0, 2);
    }
    return w;
  }
  function share(a, b) {
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) > -1) return true;
    return false;
  }
  var rows = [[], [], []];
  D.forEach(function (d, i) {
    rows[i % 3].push(i);
  });
  rows.forEach(function (r, ri) {
    var belt = mk("div", "belt"),
      tr = mk("div", "track r" + ri);
    [0, 1].forEach(function (cp) {
      r.forEach(function (i) {
        var d = D[i],
          b = mk("button", "sk c-" + d[1]),
          t = mk("span");
        b.dataset.i = i;
        if (cp) {
          b.setAttribute("aria-hidden", "true");
          b.tabIndex = -1;
        }
        t.textContent = d[0];
        b.appendChild(icon(d[0]));
        b.appendChild(t);
        (els[i] = els[i] || []).push(b);
        tr.appendChild(b);
      });
    });
    belt.appendChild(tr);
    belts.appendChild(belt);
  });
  function render() {
    info.textContent = "";
    var p = mk("p");
    if (sel < 0) {
      p.textContent =
        "Tap a skill to see where I\u2019ve used it and what it connects to.";
      info.appendChild(p);
      return;
    }
    var d = D[sel],
      top = mk("div", "ihead"),
      tx = mk("div"),
      h = mk("h3"),
      sp = mk("span"),
      rel = [];
    h.textContent = d[0];
    sp.textContent = C[d[1]];
    h.appendChild(sp);
    p.textContent = d[3]
      ? "Used in: " +
        d[3]
          .split("")
          .map(function (k) {
            return N[k];
          })
          .join(", ") +
        "."
      : "Part of my everyday toolkit. Happy to talk about it.";
    tx.appendChild(h);
    tx.appendChild(p);
    D.forEach(function (x, i) {
      if (i !== sel && share(x[3], d[3])) rel.push(x[0]);
    });
    if (rel.length) {
      var ch = mk("div", "chips");
      rel.forEach(function (n) {
        var c = mk("span", "chip ci"),
          t = mk("span");
        t.textContent = n;
        c.appendChild(icon(n));
        c.appendChild(t);
        ch.appendChild(c);
      });
      tx.appendChild(ch);
    }
    top.appendChild(icon(d[0], true));
    top.appendChild(tx);
    info.appendChild(top);
  }
  function apply() {
    els.forEach(function (g, i) {
      var d = D[i],
        rel = false,
        dim;
      if (sel > -1) {
        rel = i !== sel && share(d[3], D[sel][3]);
        dim = !(i === sel || rel);
      } else dim = flt !== "*" && d[1] !== flt;
      g.forEach(function (b) {
        b.classList.toggle("dim", dim);
        b.classList.toggle("rel", rel);
        b.classList.toggle("sel", i === sel);
        b.setAttribute("aria-pressed", i === sel);
      });
    });
    belts.classList.toggle("paused", sel > -1);
  }
  belts.addEventListener("click", function (e) {
    var b = e.target.closest(".sk");
    if (!b) return;
    var i = +b.dataset.i;
    sel = sel === i ? -1 : i;
    apply();
    render();
  });
  fx.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    flt = b.dataset.f;
    sel = -1;
    fx.querySelectorAll("button").forEach(function (x) {
      x.classList.toggle("on", x === b);
    });
    apply();
    render();
  });
})();
