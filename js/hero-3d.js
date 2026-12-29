(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    var canvas = document.getElementById("stage");
    var mobile = innerWidth < 700;
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !mobile,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    var scene = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    cam.position.z = 7;
    var mascot = new THREE.Group();
    scene.add(mascot);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x443355, 1.6));
    var keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(-3, 5, 8);
    scene.add(keyLight);
    var model = new THREE.Group();
    mascot.add(model);
    new THREE.GLTFLoader().load(
      "data/Eun1ice.glb",
      function (gltf) {
        var bounds = new THREE.Box3().setFromObject(gltf.scene);
        var center = bounds.getCenter(new THREE.Vector3());
        var size = bounds.getSize(new THREE.Vector3());
        var largestSide = Math.max(size.x, size.y, size.z);
        gltf.scene.traverse(function (object) {
          if (!object.isMesh) return;

          var materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach(function (material) {
            if (!material.emissive) return;

            if (
              (object.name === "Circle" && material.name === "GlowingStar") ||
              (object.name === "NurbsPath" && material.name === "Hair")
            ) {
              // material.emissive.setRGB(1, 1, 1);
              material.emissiveIntensity = 1.5;
              material.needsUpdate = true;
            }
          });
        });
        var fit = new THREE.Group();
        var fitScale = 3 / largestSide;
        fit.add(gltf.scene);
        fit.scale.setScalar(fitScale);
        fit.position.copy(center).multiplyScalar(-fitScale);
        model.add(fit);
      },
      undefined,
      function (error) {
        console.error("Could not load data/Eun1ice.glb:", error);
      },
    );
    var N = mobile ? 450 : 1000,
      sz = new Float32Array(N),
      ph = new Float32Array(N),
      pos = new Float32Array(N * 3),
      col = new Float32Array(N * 3),
      cs = [0xff6d1b, 0xffee55, 0x5bff89, 0x4d8aff, 0x6b5fff, 0xff64f9],
      c = new THREE.Color();
    for (var i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * (mobile ? 12 : 26);
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = -14 + Math.random() * 18;
      sz[i] = Math.random() < 0.1 ? 3.2 : 1 + Math.random() * 1.4;
      ph[i] = Math.random();
      c.setHex(cs[i % 6]);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("size", new THREE.BufferAttribute(sz, 1));
    g.setAttribute("phase", new THREE.BufferAttribute(ph, 1));
    var su = {
      t: { value: 0 },
      off: { value: 0 },
      pr: { value: renderer.getPixelRatio() },
    };
    var pts = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: su,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader:
          "attribute float size;attribute float phase;uniform float t,off,pr;varying vec3 vC;varying float vA;void main(){vC=color;vA=.55+.45*sin(t*2.+phase*6.283);vec3 p=position;p.y=mod(p.y+off+8.,16.)-8.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=size*pr*(60./-mv.z);gl_Position=projectionMatrix*mv;}",
        fragmentShader:
          "varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);a*=a;vec3 c=mix(vC,vec3(1.),smoothstep(.18,.0,d));gl_FragColor=vec4(c*(1.+a),a*vA);}",
      }),
    );
    scene.add(pts);
    function size() {
      var w = innerWidth,
        h = innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
    size();
    addEventListener("resize", size);
    var mx = 0,
      my = 0;
    addEventListener("pointermove", function (e) {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    });

    var t = 0;
    var secs = [
      "top",
      "experience",
      "projects",
      "skills",
      "about",
      "contact",
    ].map(function (id) {
      return document.getElementById(id);
    });
    var P = [
      [3, 0, 0, 1],
      [-4.6, 1, -2.5, 0.5],
      [4.6, 1.2, -2.5, 0.5],
      [-4.6, 0, -2.5, 0.55],
      [4.4, -0.5, -2.5, 0.5],
      [0, 1.8, -1, 0.7],
    ];
    function prog() {
      var y = scrollY + innerHeight * 0.4,
        i = 0,
        k;
      for (k = 1; k < secs.length; k++) {
        if (y >= secs[k].offsetTop) i = k;
      }
      var b = secs[i + 1];
      if (!b) return i;
      var g = Math.min(
        1,
        Math.max(
          0,
          ((y - secs[i].offsetTop) / (b.offsetTop - secs[i].offsetTop) - 0.55) /
            0.45,
        ),
      );
      return i + g * g * (3 - 2 * g);
    }
    function frame() {
      requestAnimationFrame(frame);
      if (!reduce) t += 0.01;
      var s = prog(),
        i0 = Math.floor(s),
        f0 = s - i0,
        A = P[i0],
        B = P[Math.min(i0 + 1, 5)],
        d = innerWidth > 760,
        tx = (A[0] + (B[0] - A[0]) * f0) * (d ? 1 : 0.3),
        ty = A[1] + (B[1] - A[1]) * f0 + (d ? 0 : 1.4),
        tz = A[2] + (B[2] - A[2]) * f0,
        ts = (A[3] + (B[3] - A[3]) * f0) * (d ? 1 : 0.55),
        cw = Math.max(0, s - 4);
      mascot.position.x += (tx - mascot.position.x) * 0.06;
      mascot.position.y +=
        (ty + Math.sin(t * 2) * 0.15 - mascot.position.y) * 0.06;
      mascot.position.z += (tz - mascot.position.z) * 0.06;
      mascot.scale.setScalar(mascot.scale.x + (ts - mascot.scale.x) * 0.06);
      mascot.rotation.y += (mx * 1.2 + t - mascot.rotation.y) * 0.05;
      mascot.rotation.x += (my * 1.2 - mascot.rotation.x) * 0.05;
      model.rotation.z = scrollY * 0.002;
      cam.position.z += (7 - cw * 1.5 - cam.position.z) * 0.05;
      pts.scale.setScalar(1 - 0.4 * cw);
      pts.rotation.y = t * 0.02;
      su.t.value = t;
      su.off.value = scrollY * 0.004;
      renderer.render(scene, cam);
    }
    frame();
  } catch (err) {
    /* no WebGL: gradient text hero still works */
  }
})();
