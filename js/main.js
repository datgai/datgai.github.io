(function () {
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // the roles typed after "I am ..." in the hero.
  var ROLES = [
    "a full-stack developer",
    "an Azure-certified engineer",
    "a hackathon finalist",
    "a CTF player",
    "a unicorn enthusiast",
  ];

  /* ---------- 1Scroll reveal ---------- */
  document.querySelectorAll(".s .rule, .s h2, .s .lead").forEach(function (el) {
    if (!el.closest(".reveal")) el.classList.add("reveal");
  });

  // Number the chips inside each glass card so they pop in one after another (CSS uses --i).
  document.querySelectorAll(".group").forEach(function (group) {
    group.querySelectorAll(".chip").forEach(function (chip, index) {
      chip.style.setProperty("--i", index);
    });
  });

  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;

        if (el.matches(".group")) {
          var position = Array.prototype.indexOf.call(
            el.parentElement.children,
            el,
          );
          el.style.transitionDelay = position * 120 + "ms";
          setTimeout(function () {
            el.style.transitionDelay = "";
          }, 1200);
        }

        el.classList.add("in");
        revealObserver.unobserve(el);
      });
    },
    { threshold: 0.15 },
  );
  document.querySelectorAll(".reveal").forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ---------- Typing subtitle ---------- */
  var typedEl = document.getElementById("typed");
  var roleIndex = 0;
  var charCount = 0;
  var deleting = false;

  function type() {
    var role = ROLES[roleIndex];
    if (reduceMotion) {
      typedEl.textContent = role; // no animation: just show the first role
      return;
    }
    charCount += deleting ? -1 : 1;
    typedEl.textContent = role.slice(0, charCount);

    var delay = deleting ? 35 : 75;
    if (!deleting && charCount === role.length) {
      deleting = true;
      delay = 1600; // pause on the full word
    } else if (deleting && charCount === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % ROLES.length;
      delay = 400;
    }
    setTimeout(type, delay);
  }
  type();

  /* ---------- Scroll progress bar ---------- */
  var bar = document.getElementById("bar");
  function updateProgress() {
    var scrollable = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform =
      "scaleX(" + (scrollable > 0 ? scrollY / scrollable : 0) + ")";
  }
  addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
})();
