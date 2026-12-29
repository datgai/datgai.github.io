(function () {
  if (!window.THREE) return;
  var sec = document.getElementById("surface"),
    cv = document.getElementById("land"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches,
    signs = [].slice.call(sec.querySelectorAll(".sign")),
    R = 10,
    TAU = Math.PI * 2,
    ren;
  try {
    ren = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  } catch (e) {
    return;
  }
  ren.setPixelRatio(Math.min(devicePixelRatio, 2));
  var scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100),
    pv = new THREE.Group(),
    UP = new THREE.Vector3(0, 1, 0),
    DN = new THREE.Vector3(0, -1, 0),
    vv = new THREE.Vector3(),
    i,
    k,
    f;
  pv.position.y = -R + 0.5;
  scene.add(pv);
  scene.add(new THREE.HemisphereLight(0xcfeeff, 0x3a6b3a, 0.9));
  var sl = new THREE.DirectionalLight(0xfff1d0, 1.1);
  sl.position.set(5, 8, 7);
  scene.add(sl);
  function M(c) {
    return new THREE.MeshStandardMaterial({
      color: c,
      flatShading: true,
      roughness: 1,
      metalness: 0,
    });
  }
  function hAt(x, y, z) {
    return (
      Math.sin(x * 3.1 + 1.3) * Math.sin(y * 2.6 + 0.7) * 0.6 +
      Math.sin(z * 3.4 + x * 2.1) * Math.cos(y * 4.1) * 0.5 +
      Math.sin(x * 7 + y * 5) * 0.15 +
      1.8 * Math.max(0, 1 - Math.abs(z) / 0.34) -
      0.2
    );
  }
  function rad(h) {
    return R * (h < 0.1 ? 0.985 : 1 + 0.022 * h);
  }
  function dirOf(th, z) {
    return new THREE.Vector3(Math.sin(th), Math.cos(th), z / R).normalize();
  }
  function place(o, th, z) {
    var d = dirOf(th, z);
    o.position.copy(d).multiplyScalar(rad(hAt(d.x, d.y, d.z)));
    o.quaternion.setFromUnitVectors(UP, d);
    pv.add(o);
  }
  var g = new THREE.IcosahedronGeometry(R, 7),
    pa = g.attributes.position,
    col = new Float32Array(pa.count * 3),
    v = new THREE.Vector3(),
    c = new THREE.Color();
  for (i = 0; i < pa.count; i++) {
    v.fromBufferAttribute(pa, i).normalize();
    v.multiplyScalar(rad(hAt(v.x, v.y, v.z)));
    pa.setXYZ(i, v.x, v.y, v.z);
  }
  for (f = 0; f < pa.count; f += 3) {
    var hs = 0;
    for (k = 0; k < 3; k++) {
      v.fromBufferAttribute(pa, f + k).normalize();
      hs += hAt(v.x, v.y, v.z);
    }
    hs /= 3;
    c.set(
      hs < 0.1
        ? "#2f86e6"
        : hs < 0.5
          ? "#8fdc72"
          : hs < 1.2
            ? "#4fb04f"
            : hs < 1.8
              ? "#8a7a55"
              : "#f3f6fa",
    );
    var jt = Math.sin(f * 12.9898) * 43758.5453;
    jt = 0.92 + (jt - Math.floor(jt)) * 0.16;
    for (k = 0; k < 3; k++) {
      col[(f + k) * 3] = c.r * jt;
      col[(f + k) * 3 + 1] = c.g * jt;
      col[(f + k) * 3 + 2] = c.b * jt;
    }
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  var planet = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 1,
      metalness: 0,
    }),
  );
  pv.add(planet);
  var tg = [
      new THREE.CylinderGeometry(0.12, 0.16, 0.5, 5),
      new THREE.ConeGeometry(0.55, 1.1, 5),
      new THREE.ConeGeometry(0.4, 0.9, 5),
    ],
    tm = [M(0x7a4e2d), M(0x2e9d4f), M(0x3dbb5f)],
    seed = 7;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (i = 0; i < 40; i++) {
    var th = rnd() * TAU,
      z = (rnd() < 0.8 ? 1 : -1) * (1.3 + rnd() * 3.4),
      d = dirOf(th, z),
      h = hAt(d.x, d.y, d.z);
    if (h < 0.35 || h > 1.5) continue;
    var tr = new THREE.Group();
    tr.scale.setScalar(0.8 + rnd() * 0.7);
    [
      [0, 0.25],
      [1, 0.95],
      [2, 1.6],
    ].forEach(function (a) {
      var m = new THREE.Mesh(tg[a[0]], tm[a[0]]);
      m.position.y = a[1];
      tr.add(m);
    });
    place(tr, th, z);
  }
  var th4 = [],
    boards = [];
  signs.forEach(function (a, j) {
    var t = 0.5 + (j * Math.PI) / 2,
      gr = new THREE.Group(),
      post = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.3, 0.14),
        M(0x8d6e63),
      ),
      bd = new THREE.Mesh(new THREE.BoxGeometry(1, 0.45, 0.12), M(0xe8dcc8));
    post.position.y = 0.65;
    bd.position.y = 1.35;
    gr.add(post, bd);
    place(gr, t, 0);
    th4[j] = t;
    boards[j] = bd;
  });
  var rig = new THREE.Group(),
    cm = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      flatShading: true,
      roughness: 1,
      emissive: 0x8899aa,
      emissiveIntensity: 0.3,
    });
  rig.position.copy(pv.position);
  scene.add(rig);
  for (i = 0; i < 7; i++) {
    var cg = new THREE.Group(),
      an = rnd() * TAU,
      rr = R + 2.3 + rnd() * 2;
    for (k = 0; k < 3; k++) {
      var b = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.6 + rnd() * 0.4, 0),
        cm,
      );
      b.position.set(k * 0.7 - 0.7, rnd() * 0.3, rnd() * 0.4);
      cg.add(b);
    }
    cg.position.set(Math.sin(an) * rr, Math.cos(an) * rr, -2 + rnd() * 4);
    cg.rotation.z = -an;
    rig.add(cg);
  }

  function box(w, h, d, m, x, y, z) {
    var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    return o;
  }
  function limb(w, h, d, m, x, y, z) {
    var p = new THREE.Group();
    p.position.set(x, y, z);
    p.add(box(w, h, d, m, 0, -h / 2, 0));
    return p;
  }
  var fig = new THREE.Group(),
    red = M(0xd62828),
    dk = M(0x1b1b2b),
    gl = M(0x9ad0f5),
    hm = M(0x6b5fff),
    pb = new THREE.Group(),
    wheels = [];

  var hl = M(0xfff6a8),
    tl = M(0xff3b3b);
  pb.add(
    box(1.9, 0.42, 0.9, red, 0, 0.5, 0),
    box(1.02, 0.4, 0.78, red, -0.1, 0.9, 0),
    box(0.9, 0.2, 0.8, gl, -0.1, 0.92, 0),
    box(1.9, 0.1, 0.92, dk, 0, 0.3, 0),
    box(0.2, 0.05, 0.8, hm, -0.88, 0.76, 0),
    box(0.06, 0.12, 0.18, hl, 0.96, 0.55, 0.28),
    box(0.06, 0.12, 0.18, hl, 0.96, 0.55, -0.28),
    box(0.06, 0.12, 0.18, tl, -0.96, 0.55, 0.28),
    box(0.06, 0.12, 0.18, tl, -0.96, 0.55, -0.28),
  );
  [
    [0.6, 0.46],
    [0.6, -0.46],
    [-0.6, 0.46],
    [-0.6, -0.46],
  ].forEach(function (a) {
    var wg = new THREE.Group(),
      cy = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 8), dk),
      hb = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.2, 6),
        M(0xcfd3da),
      );
    cy.rotation.x = hb.rotation.x = Math.PI / 2;
    wg.add(cy, hb);
    wg.position.set(a[0], 0.28, a[1]);
    wheels.push(wg);
    fig.add(wg);
  });
  fig.add(pb);
  scene.add(fig);
  var rot = 0,
    dir = 1,
    ph = 0,
    sm = 0,
    keys = {},
    btn = { l: 0, r: 0, j: 0 },
    ptr = 0,
    active = false,
    last = 0,
    near = null,
    jy = 0,
    vy = 0,
    gnd = 0,
    W = 1,
    H = 1,
    ray = new THREE.Raycaster();
  function fit() {
    W = sec.clientWidth;
    H = sec.clientHeight;
    ren.setSize(W, H, false);
    var a = W / H;
    cam.aspect = a;
    cam.position.set(0, 3.4, a < 0.9 ? 21 : a < 1.5 ? 17 : 14);
    cam.lookAt(0, 2.2, 0);
    cam.updateProjectionMatrix();
  }
  function loop(t) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (!active) return;
    var d = 0;
    if (keys.a || keys.arrowleft || btn.l) d -= 1;
    if (keys.d || keys.arrowright || btn.r) d += 1;
    if (!d) d = ptr;
    sm += (d - sm) * Math.min(1, dt * 8);
    if (d) dir = d;
    rot += (sm * dt * 4.6) / R;
    ph += Math.abs(sm) * dt * 9;
    pv.rotation.z = rot;
    rig.rotation.z = rot * 1.2 + (reduce ? 0 : t * 0.00005);
    if ((keys.w || keys[" "] || btn.j) && jy <= 0 && vy <= 0) vy = 8;
    jy += vy * dt;
    vy -= 22 * dt;
    if (jy < 0) {
      jy = 0;
      vy = 0;
    }
    pv.updateMatrixWorld(true);
    ray.set(vv.set(0, pv.position.y + R * 1.3, 0), DN);
    var hit = ray.intersectObject(planet)[0];
    gnd +=
      ((hit ? hit.point.y : pv.position.y + R) - gnd) * Math.min(1, dt * 14);
    var sw = Math.min(1, Math.abs(sm));
    wheels.forEach(function (w) {
      w.rotation.z = -ph;
    });
    pb.position.y = Math.sin(ph * 2) * 0.02 * sw;
    pb.rotation.z = -sw * 0.03;
    fig.position.y = gnd + jy + Math.abs(Math.sin(ph)) * 0.05 * Math.abs(sm);
    fig.rotation.y +=
      ((dir > 0 ? 0 : Math.PI) - fig.rotation.y) * Math.min(1, dt * 10);
    hm.color.setHSL((t / 5000) % 1, 0.9, 0.6);
    near = null;
    signs.forEach(function (a, j) {
      var ang = ((((th4[j] - rot) % TAU) + TAU + Math.PI) % TAU) - Math.PI,
        n = Math.abs(ang) < 0.13;
      if (n) near = a;
      boards[j].getWorldPosition(vv);
      vv.y += 0.5;
      vv.project(cam);
      var vis = vv.z < 1 && Math.abs(ang) < 1.4;
      a.style.opacity = vis ? 1 : 0;
      a.style.pointerEvents = vis ? "auto" : "none";
      a.style.transform =
        "translate(" +
        (vv.x * 0.5 + 0.5) * W +
        "px," +
        (-vv.y * 0.5 + 0.5) * H +
        "px) translate(-50%,-100%)" +
        (n ? " scale(1.12)" : "");
      a.classList.toggle("near", n);
    });
    ren.render(scene, cam);
  }
  addEventListener("keydown", function (e) {
    if (!active) return;
    var q = e.key.toLowerCase();
    if (["a", "d", "w", "arrowleft", "arrowright", " "].indexOf(q) > -1) {
      keys[q] = true;
      if (q === " " || q.indexOf("arrow") === 0) e.preventDefault();
    } else if (q === "e" && near) near.click();
  });
  addEventListener("keyup", function (e) {
    keys[e.key.toLowerCase()] = false;
  });
  cv.addEventListener("pointerdown", function (e) {
    var r = cv.getBoundingClientRect();
    ptr = e.clientX < r.left + r.width / 2 ? -1 : 1;
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) {
    cv.addEventListener(n, function () {
      ptr = 0;
    });
  });
  sec.querySelectorAll("[data-k]").forEach(function (b) {
    var q = b.dataset.k;
    b.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      btn[q] = 1;
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) {
      b.addEventListener(n, function () {
        btn[q] = 0;
      });
    });
    b.addEventListener("contextmenu", function (e) {
      e.preventDefault();
    });
  });
  new IntersectionObserver(
    function (e) {
      active = e[0].isIntersecting;
    },
    { threshold: 0.35 },
  ).observe(sec);
  fit();
  addEventListener("resize", fit);
  requestAnimationFrame(loop);
})();
