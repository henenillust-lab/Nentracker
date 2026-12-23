/* 랜딩 새 판 시안 ① — 첫 칸 스크롤 장면 · 마감 영상 단계 (2026-12-08) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const D = window.NT_DATA || { talk: {}, fire: {} };
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (a) => (a && a.length ? a[Math.floor(Math.random() * a.length)] : "");

  /* ── 별 (하늘 칸에만 · 느리게 깜빡) ── */
  const cv = $("#heroStars");
  if (cv) {
    const cx = cv.getContext("2d");
    let st = [], w = 0, h = 0;
    const fit = () => {
      const r = devicePixelRatio || 1;
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * r; cv.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0);
      const n = Math.round(w * h / 9000);
      st = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h * 0.55, s: Math.random() < 0.12 ? 2 : 1, p: Math.random() * 6.28, v: 0.4 + Math.random() }));
    };
    const draw = (t) => {
      cx.clearRect(0, 0, w, h);
      for (const s of st) {
        const a = RM ? 0.6 : 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(s.p + t / 1000 * s.v));
        cx.fillStyle = `rgba(235,238,255,${a})`;
        cx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
      }
      if (!RM) requestAnimationFrame(draw);
    };
    fit(); addEventListener("resize", fit); requestAnimationFrame(draw);
  }

  /* ── 헨냥이 쓰다듬기 ── */
  const bubble = $("#bubble"), scene = $("#scene");
  let bubT = 0;
  const clampBubble = () => {  // 화면 밖으로 나가면 안으로 밀어 넣음 (좁은 화면 · 장면이 화면보다 넓고 스크롤 따라 커짐)
    if (!bubble || !bubble.classList.contains("on")) return;
    const z = parseFloat(getComputedStyle(scene || bubble).getPropertyValue("--zoom")) || 1;
    const old = parseFloat(bubble.style.getPropertyValue("--dx")) || 0;
    const r = bubble.getBoundingClientRect(), pad = 12;
    const cxm = r.left + r.width / 2 - old * z, half = bubble.offsetWidth * z / 2;  // dx 뺀 원래 가운데 · 실제 폭(커지는 중 scale 말고)
    const L = cxm - half, R = cxm + half;
    const dx = (L < pad ? pad - L : R > innerWidth - pad ? innerWidth - pad - R : 0) / z;
    bubble.style.setProperty("--dx", dx.toFixed(1) + "px");
  };
  const say = (line, ms = 2600) => {
    if (!bubble || !line) return;
    bubble.textContent = line; bubble.style.setProperty("--dx", "0px"); bubble.classList.add("on");
    clampBubble();
    clearTimeout(bubT); bubT = setTimeout(() => bubble.classList.remove("on"), ms);
  };
  const nyang = $("#nyang");
  if (nyang) nyang.addEventListener("click", () => {
    say(pick(D.talk.click) || "왔어?");
    const img = nyang.querySelector("img");
    img.src = "img/hennyang_happy.png";
    clearTimeout(nyang._t); nyang._t = setTimeout(() => (img.src = "img/hennyang.png"), 1400);
  });

  /* ── 첫 칸: 스크롤 = 불 단계 · 글 세 장 · 살짝 다가감 ── */
  const hero = $(".hero"), fa = $("#fireA"), fb = $("#fireB"), fname = $("#fireName"), hint = $("#hint");
  const dots = [...document.querySelectorAll("#fireDots i")], slides = [...document.querySelectorAll(".slide")];
  for (let s = 2; s <= 8; s++) { const im = new Image(); im.src = `img/fire${s}.webp`; }
  let cur = 0, front = fa, back = fb, said = {};
  const setFire = (s) => {
    if (s === cur) return;
    cur = s;
    const inc = back, out = front;  // 바꿔 끼우기 전에 잡아 둠 (rAF 안에서 front/back은 이미 바뀜)
    inc.src = RM ? `img/fire${s}_still.webp` : `img/fire${s}.webp`;
    inc.hidden = false; inc.style.opacity = 0;
    requestAnimationFrame(() => { inc.style.opacity = 1; out.style.opacity = 0; });
    clearTimeout(out._h); out._h = setTimeout(() => { if (out.style.opacity === "0") out.hidden = true; }, 750);
    clearTimeout(inc._h);
    [front, back] = [inc, out];
    if (fname) fname.textContent = `모닥불 Lv.${s} · ${D.fire[s] || ""}`;
    dots.forEach((d, i) => d.classList.toggle("on", i < s));
    if (s === 8 && !said[s] && window._sayQ) { said[s] = 1; setTimeout(() => window._sayQ({ fn: () => cur === 8 && say("불 가에 앉으면 다들 표정이 순하다냥", 3000) }), 1800); }
    if (window._crowdTo) window._crowdTo(s);
  };
  let curSlide = 0;
  const setSlide = (i) => {
    if (i === curSlide) return;
    curSlide = i;
    slides.forEach((el, k) => { el.classList.toggle("on", k === i); el.setAttribute("aria-hidden", k === i ? "false" : "true"); });
  };
  const onScroll = () => {
    const r = hero.getBoundingClientRect();
    const span = hero.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
    setFire(Math.min(8, 1 + Math.floor(p * 8.4)));
    setSlide(p < 0.3 ? 0 : p < 0.64 ? 1 : 2);
    if (scene && !RM) scene.style.setProperty("--zoom", (1 + 0.26 * p).toFixed(4));
    if (hint) hint.classList.toggle("off", p > 0.04);
    clampBubble();
  };
  if (RM) { setFire(4); } else {
    fa.style.opacity = 1; setFire(1);
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();
  }


  /* ── 모여드는 친구 · 동물: 불 단계(lv)가 되면 양옆에서 걸어 들어와 불 둘레에 앉음 · 단계가 내려가면 사라짐
        동물 시트 = camp_art/animals (가로 한 줄 · 앱과 같은 그림) · 친구 = 앱 도트(64칸) · 대사 = 앱 대사(첫 인사 · 모닥불) ── */
  const SW = 1376;  // 장면 그림 폭 (칸 = 그림 1px)
  const AN = {  // 시트: 한 칸 w×h · 칸 수 n · 걷기 · 쉬기 (animals.json 값 그대로)
    cat_ginger: { w: 32, h: 21, n: 85, walk: [45, 8], rest: [57, 8], size: 0.62 },
    bunny: { w: 32, h: 28, n: 30, walk: [8, 5], rest: [0, 8], size: 0.55 },
    hedgehog: { w: 32, h: 14, n: 21, walk: [3, 4], rest: [15, 6], size: 0.42 },
    fox: { w: 22, h: 18, n: 49, walk: [19, 8], rest: [0, 5], size: 0.58 },
    dog_golden: { w: 43, h: 29, n: 33, walk: [11, 8], rest: [29, 2], size: 0.7 },
    capybara: { w: 50, h: 38, n: 36, walk: [13, 6], rest: [27, 2], size: 0.7 },
    squirrel: { w: 22, h: 19, n: 32, walk: [12, 8], rest: [24, 2], size: 0.42 },
  };
  // [단계, 종류, 이름, 앉을 x%, 발 y%, 들어올 쪽, 대사]
  const CROWD = [
    [2, "an", "cat_ginger", 36.2, 86.6, "l"],
    [3, "an", "bunny", 62.4, 85.4, "r"],
    [4, "fr", "nunagom", 57.6, 89.4, "r", "오늘부터 같이 하자. 정리는 언니가 도울게."],
    [4, "an", "hedgehog", 46.4, 84.2, "l"],
    [5, "fr", "beetle", 34.6, 91.6, "l"],
    [5, "an", "fox", 66.6, 88.2, "r"],
    [6, "fr", "blackdog", 61.8, 93.2, "r"],
    [6, "an", "dog_golden", 28.8, 88.6, "l"],
    [7, "fr", "sangkyu", 44.2, 94.6, "l", "반갑데이! 오늘부터 니랑 내랑 한 팀이데이"],
    [7, "fr", "bbanggyul", 53.4, 95.2, "r"],
    [7, "an", "squirrel", 55.6, 83.8, "r"],
    [8, "fr", "mongus", 30.8, 93.4, "l"],
    [8, "fr", "taesik", 68.2, 92.6, "r"],
    [8, "fr", "hatsuguri", 39.2, 96.2, "l"],
    [8, "an", "capybara", 72.4, 86.4, "r"],
  ];
  const crowdEl = $("#crowd");
  const who = CROWD.map(([lv, kind, id, x, y, from, line]) => {
    const el = document.createElement("div");
    el.className = `who ${kind === "fr" ? "fp" : kind}`;  // .fr = 예전 친구 칸 이름과 겹침
    const i = document.createElement("i");
    el.appendChild(i);
    let w, h, a = null;
    if (kind === "an") {
      a = AN[id]; const k = Math.max(1, 2 * a.size);
      w = a.w * k; h = a.h * k;
      i.style.backgroundImage = `url(img/an/${id}.png)`;
      i.style.backgroundSize = `${a.n * 100}% 100%`;
    } else {
      w = h = 64;
      i.style.backgroundImage = `url(img/f_${id}.png)`;
    }
    el.style.width = (w / SW * 100) + "%";
    el.style.height = (h / (SW * 768 / 1376) * 100) + "%";
    el.style.top = `calc(${y}% - ${(h / 768 * 100).toFixed(3)}%)`;
    const z = Math.round(y * 10);
    el.style.zIndex = z;
    crowdEl && crowdEl.appendChild(el);
    const o = { lv, kind, id, x, from, el, i, a, say: null, line0: line, z, state: "out", f: 0, t: 0 };
    el.addEventListener("click", () => o.state !== "out" && poke(o));
    return o;
  });
  const frame = (o, set) => {
    if (!o.a) return;
    const [st, n] = set, idx = st + (o.f % n);
    o.i.style.backgroundPosition = `${(idx / (o.a.n - 1)) * 100}% 0`;
  };
  const sayQ = [];
  let saying = 0;
  const clampSay = (el) => {
    const r = el.getBoundingClientRect(), z = parseFloat(scene && scene.style.getPropertyValue("--zoom")) || 1, pad = 12;
    const old = parseFloat(el.style.getPropertyValue("--dx")) || 0;
    const c = r.left + r.width / 2 - old * z, half = el.offsetWidth * z / 2;
    const dx = (c - half < pad ? pad - (c - half) : c + half > innerWidth - pad ? innerWidth - pad - (c + half) : 0) / z;
    el.style.setProperty("--dx", dx.toFixed(1) + "px");
  };
  const nextSay = () => {
    if (saying || !sayQ.length) return;
    const o = sayQ.shift();
    if (o.fn) { saying = 1; o.fn(); setTimeout(() => { saying = 0; setTimeout(nextSay, 400); }, 3000); return; }
    if (o.state !== "in") return nextSay();
    saying = 1; showSay(o, o.line0, 3000);
    setTimeout(() => { saying = 0; setTimeout(nextSay, 400); }, 3000);
  };
  // 2026-12-08 말하는 친구는 맨 앞으로 (뒤에 선 친구 말풍선이 앞줄 친구에 가리던 것) · 누르면 그 친구 대사
  const FR = {};
  (D.friends || []).forEach((f) => (FR[f.id] = f));
  const showSay = (o, line, ms) => {
    if (!o.say) { o.say = document.createElement("p"); o.say.className = "say"; o.el.appendChild(o.say); }
    o.say.textContent = line;
    o.say.style.setProperty("--dx", "0px");
    o.el.style.zIndex = 3000; o.say.classList.add("on"); clampSay(o.say);
    clearTimeout(o.sayT);
    o.sayT = setTimeout(() => { o.say.classList.remove("on"); o.el.style.zIndex = o.z; }, ms);
  };
  const poke = (o) => {
    o.el.classList.remove("poke"); void o.el.offsetWidth; o.el.classList.add("poke");
    if (o.kind === "fr") {
      const f = FR[o.id], ls = f ? (f.lines || []).concat(f.intro || []) : [];
      let line = pick(ls);
      if (ls.length > 1) while (line === o.lastLine) line = pick(ls);
      o.lastLine = line;
      if (line) showSay(o, line, 2600);
    }
  };
  const arrive = (o) => {
    o.state = "walk"; o.f = 0;
    const off = o.from === "l" ? -22 : 22;
    o.el.style.transition = "none";
    o.el.style.left = (o.x + off) + "%";
    o.el.classList.toggle("flip", o.from === "r");
    o.el.classList.add("walk"); o.el.classList.remove("land");
    void o.el.offsetWidth;
    o.el.style.transition = "";
    o.el.classList.add("in");
    o.el.style.left = o.x + "%";
    clearTimeout(o.t);
    o.t = setTimeout(() => {
      o.state = "in"; o.f = 0;
      o.el.classList.remove("walk"); o.el.classList.add("land");
      o.el.classList.toggle("flip", o.x > 50);  // 불(가운데)을 봄
      if (o.line0) { sayQ.push(o); nextSay(); }
    }, 1750);
  };
  const leave = (o) => {
    clearTimeout(o.t); o.state = "out";
    o.el.classList.remove("in", "walk", "land");
    if (o.say) o.say.classList.remove("on");
    clearTimeout(o.sayT); o.el.style.zIndex = o.z;
  };
  const crowdTo = (lv) => {
    who.forEach((o, k) => {
      if (lv >= o.lv && o.state === "out") setTimeout(() => o.state === "out" && cur >= o.lv && arrive(o), (k % 2) * 380);
      else if (lv < o.lv && o.state !== "out") leave(o);
    });
  };
  if (RM) {  // 움직임 줄이기 = 모두 그 자리에 앉아 있음
    who.forEach((o) => { o.state = "in"; o.el.style.left = o.x + "%"; o.el.classList.add("in"); o.el.classList.toggle("flip", o.x > 50); if (o.a) frame(o, o.a.rest); });
  } else {
    let last = 0;
    const anim = (t) => {
      if (t - last > 120) {
        last = t;
        who.forEach((o) => {
          if (o.state === "out" || !o.a) return;
          o.f++;
          frame(o, o.state === "walk" ? o.a.walk : o.a.rest);
        });
      }
      requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
  }

  /* ── 모닥불 누르기 (앱 0.9.39.3과 같게): 불이 넓고 밝게 화르륵 솟았다가 1.5초쯤 가라앉음 + 불똥 · 불빛 · 연타 = 불똥만 더 ── */
  const fireHit = (e) => {
    const r = front.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    return fx > 0.34 && fx < 0.66 && fy > 0.25 && fy < 0.92;
  };
  let flareT = 0;
  const sparks = (n) => {
    const r = front.getBoundingClientRect(), sr = scene.getBoundingClientRect();
    const z = sr.width / scene.offsetWidth || 1;
    const cx = (r.left + r.width / 2 - sr.left) / z, cy = (r.top + r.height * 0.62 - sr.top) / z;
    for (let k = 0; k < n; k++) {
      const s = document.createElement("i");
      s.className = "spark";
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.5, d = 40 + Math.random() * 90;
      s.style.left = (cx + (Math.random() - 0.5) * 30) + "px"; s.style.top = cy + "px";
      s.style.setProperty("--tx", (Math.cos(ang) * d).toFixed(1) + "px");
      s.style.setProperty("--ty", (Math.sin(ang) * d - 20).toFixed(1) + "px");
      s.style.animationDuration = (0.7 + Math.random() * 0.6).toFixed(2) + "s";
      if (Math.random() < 0.35) s.classList.add("y");
      scene.appendChild(s);
      s.addEventListener("animationend", () => s.remove(), { once: true });
    }
  };
  if (scene) {
    const glow = document.createElement("div");
    glow.className = "fire-glow";
    scene.insertBefore(glow, $("#crowd"));
    scene.addEventListener("mousemove", (e) => { scene.style.cursor = e.target.closest(".who, .nyang") ? "" : fireHit(e) ? "pointer" : ""; });
    scene.addEventListener("click", (e) => {
      if (e.target.closest(".who, .nyang") || !fireHit(e)) return;
      const again = performance.now() - flareT < 1500;  // 연타 = 불똥만 더
      sparks(again ? 6 : 12);
      if (again || RM) return;
      flareT = performance.now();
      [front, glow].forEach((el) => { el.classList.remove("flare"); void el.offsetWidth; el.classList.add("flare"); });
    });
    [fa, fb].forEach((el) => el.addEventListener("animationend", () => el.classList.remove("flare")));
    glow.addEventListener("animationend", () => glow.classList.remove("flare"));
  }

  window._crowdTo = crowdTo;
  window._sayQ = (o) => { sayQ.push(o); nextSay(); };  // 헨냥이 대사도 같은 줄에 (말풍선 한 번에 하나)
  if (cur) crowdTo(cur);

  /* ── 흐름 영상 칸(마감 · 뽀모 · 리포트 …): 보일 때만 재생 · 단계 칩이 영상 시각을 따라감 · 누르면 그 장면으로 ──
     꼴: <figure class="film"><video data-t="img/X_t.json"> + <button class="film-pp"></figure> 다음에 <ol class="steps"> (button data-at = json chap 키) */
  document.querySelectorAll("figure.film").forEach((fig) => {
    const v = fig.querySelector("video"), pp = fig.querySelector(".film-pp");
    let ol = fig.nextElementSibling;
    while (ol && !ol.classList.contains("steps")) ol = ol.nextElementSibling;
    const steps = ol ? [...ol.querySelectorAll("button[data-at]")] : [];
    if (!v) return;
    const order = steps.map((b) => b.dataset.at);
    let T = { total: v.duration || 10, chap: {} };
    if (v.dataset.t) fetch(v.dataset.t).then((r) => r.json()).then((j) => (T = j)).catch(() => {});
    let user = false;  // 사용자가 멈췄으면 다시 보여도 자동 재생 X
    const play = () => { if (!RM && !user) v.play().catch(() => {}); };
    if (RM) { v.controls = true; if (pp) pp.hidden = true; }
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? play() : v.pause())), { threshold: 0.35 }).observe(v);
    if (pp) {
      const ico = (paused) => (pp.innerHTML = paused
        ? '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>');
      pp.addEventListener("click", () => { if (v.paused) { user = false; v.play(); } else { user = true; v.pause(); } });
      v.addEventListener("play", () => { ico(false); pp.setAttribute("aria-label", "일시 정지"); });
      v.addEventListener("pause", () => { ico(true); pp.setAttribute("aria-label", "재생"); });
    }
    if (!steps.length) return;
    let raf = 0;
    const tick = () => {
      const t = v.currentTime, c = T.chap || {}, total = T.total || v.duration || 1;
      const starts = order.map((k, i) => (i === 0 ? 0 : c[k] ?? 0));
      steps.forEach((b, i) => {
        const s0 = starts[i], s1 = i + 1 < starts.length ? starts[i + 1] : total;
        const on = t >= s0 && t < s1;
        b.classList.toggle("on", on);
        const f = on ? Math.min(1, (t - s0) / Math.max(0.01, s1 - s0)) : 0;
        b.querySelector(".bar i").style.width = (f * 100).toFixed(1) + "%";
      });
      raf = v.paused ? 0 : requestAnimationFrame(tick);
    };
    v.addEventListener("play", () => { if (!raf) raf = requestAnimationFrame(tick); });
    v.addEventListener("seeked", () => { if (!raf) tick(); });
    steps.forEach((b) => b.addEventListener("click", () => {
      v.currentTime = (T.chap || {})[b.dataset.at] ?? 0; user = false; play();
    }));
  });
  /* ── 폰 · 패드 칸([data-films]): 단계 없는 영상 여럿 = 보일 때만 재생 · 단추 하나로 모두 멈춤 (0.9.75) ── */
  document.querySelectorAll("[data-films]").forEach((box) => {
    const vs = [...box.querySelectorAll("video")], pp = box.querySelector(".film-pp");
    if (RM) { vs.forEach((v) => (v.controls = true)); if (pp) pp.hidden = true; return; }
    let user = false, shown = false;
    const run = () => vs.forEach((v) => { if (shown && !user) v.play().catch(() => {}); else v.pause(); });
    new IntersectionObserver((es) => es.forEach((e) => { shown = e.isIntersecting; run(); }), { threshold: 0.2 }).observe(box);
    if (pp) pp.addEventListener("click", () => {
      user = !user; run();
      pp.setAttribute("aria-label", user ? "재생" : "일시 정지");
      pp.querySelector("path").setAttribute("d", user ? "M8 5.5v13l10-6.5z" : "M8 5h3v14H8zM13 5h3v14h-3z");
    });
  });
  /* ── 들어올 때: 칸마다 제목 → 글 → 그림 차례로 ── */
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  const add = (el, i) => { el.classList.add("rise"); el.style.setProperty("--d", Math.min(i * 80, 480) + "ms"); io.observe(el); };
    document.querySelectorAll(".band").forEach((sec) => {
    const parts = sec.querySelectorAll(":scope > h2, :scope > p, :scope > ul, :scope > .sw-btns, :scope > .board-wrap, :scope > figure, .feat-text > *, .feat-shot, .friends-head > *, .letter > *, .faq > *, .neighbors > figure, .multi-text > *");
    parts.forEach((el, i) => add(el, i % 8));
  });
  document.querySelectorAll(".cta-text > *, .cta-pet").forEach(add);

  /* ── 마지막 칸 헨냥이 인사 ── */
  const ctaB = $("#ctaBubble");
  if (ctaB) {
    new IntersectionObserver((ents, ob) => {
      ents.forEach((e) => { if (e.isIntersecting) { ctaB.textContent = pick(D.talk.hello_open) || ctaB.textContent; ob.disconnect(); } });
    }, { threshold: 0.4 }).observe(ctaB);
  }

  /* ── 화면 넘기기 칸 = 보이면 저절로 다음 그림 (5.5초 · 누른 단추 아래 진행 줄) · 사용자가 한 번 누르면 그 칸은 멈춤 ── */
  /* ── 모바일(760px 이하) = 알약 단추 없이 화면을 세로로 늘어놓아 스크롤로 봄 (헤넨 님 2026-12-08 '알약 가독성 구림') ── */
  const MOB = matchMedia("(max-width: 760px)").matches;
  if (MOB) {
    document.documentElement.classList.add("mob");
    document.querySelectorAll("[data-switch], #themePick").forEach((box) => {
      const id = box.dataset.switch || "theme";
      const fig = document.querySelector(`[data-screen="${id}"]`);
      if (!fig) return;
      const list = document.createElement("div");
      list.className = "mstack" + (id === "theme" ? " mstack-grid" : "");
      box.querySelectorAll("button[data-src]").forEach((b) => {
        const f = document.createElement("figure");
        f.className = "screen";
        const im = new Image(); im.src = b.dataset.src; im.loading = "lazy"; im.decoding = "async";
        im.alt = (b.dataset.cap || b.textContent).split(/[:.]/)[0] + " 화면";
        const c = document.createElement("figcaption"); c.textContent = b.dataset.cap || b.textContent;
        f.append(im, c); list.appendChild(f);
      });
      fig.after(list);
      fig.classList.add("m-off");
    });
    const mc = document.querySelector(".mini-desk-fig figcaption");
    if (mc) mc.textContent = "미니 화면을 끌어 옮겨 봐요.";
    document.querySelectorAll("#mini .feat-list li").forEach((li) => { li.innerHTML = li.innerHTML.replace("오른쪽 미니 화면", "아래 미니 화면"); });
  }

  if (!RM && !MOB) document.querySelectorAll("[data-switch]").forEach((box) => {
    const bs = [...box.querySelectorAll("button")];
    if (bs.length < 2) return;
    let on = false, stop = false, t = 0;
    const MS = 5500;
    const mark = () => { bs.forEach((b) => b.classList.remove("auto")); const cur = bs.find((b) => b.getAttribute("aria-selected") === "true"); if (cur && !stop) { void cur.offsetWidth; cur.style.setProperty("--ms", MS + "ms"); cur.classList.add("auto"); } };
    const tick = () => {
      clearTimeout(t);
      if (!on || stop) return;
      t = setTimeout(() => {
        const i = bs.findIndex((b) => b.getAttribute("aria-selected") === "true");
        box._auto = true; bs[(i + 1) % bs.length].click(); box._auto = false;
        mark(); tick();
      }, MS);
    };
    box.addEventListener("click", (e) => { if (e.isTrusted) { stop = true; clearTimeout(t); bs.forEach((b) => b.classList.remove("auto")); } }, true);
    new IntersectionObserver((es) => es.forEach((e) => { on = e.isIntersecting; if (on) { mark(); tick(); } else clearTimeout(t); }), { threshold: 0.45 })
      .observe(document.querySelector(`[data-screen="${box.dataset.switch}"]`) || box);
  });

  /* ── 기간이 있는 이벤트 글 = data-end 시각이 지나면 뺌 (올릴 때도 set_release.py가 같은 규칙으로 뺌) ── */
  document.querySelectorAll("[data-end]").forEach((el) => { if (Date.now() > Date.parse(el.dataset.end)) el.remove(); });

  /* ── 버전 · 크기 · 받은 횟수 (GitHub 릴리스에서 바로 · 못 받으면 HTML에 적힌 값 그대로 · tools/landing/set_release.py가 릴리스마다 적어 둠) ── */
  (async () => {
    const API = "https://api.github.com/repos/henenillust-lab/Nentracker/releases";
    const KEY = "nt_rel_v1";
    const put = (k, v) => document.querySelectorAll(`[data-nt="${k}"]`).forEach((el) => { el.textContent = v; });
    let info = null;
    try {
      const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (c && Date.now() - c.t < 10 * 60 * 1000) info = c;
    } catch (_) { /* 저장 못 함 = 그냥 받음 */ }
    if (!info) {
      try {
        let dl = 0, ver = "", size = 0;
        for (let page = 1; page <= 5; page++) {
          const r = await fetch(`${API}?per_page=100&page=${page}`, { headers: { Accept: "application/vnd.github+json" } });
          if (!r.ok) throw new Error(r.status);
          const rels = await r.json();
          rels.forEach((rel) => {
            if (rel.draft || rel.prerelease) return;
            (rel.assets || []).forEach((a) => {
              if (!/\.exe$/i.test(a.name)) return;
              dl += a.download_count || 0;
              if (!ver && a.name === "Nentracker_Setup.exe") { ver = (rel.tag_name || "").replace(/^v/, ""); size = a.size; }
            });
          });
          if (rels.length < 100) break;
        }
        info = { t: Date.now(), dl, ver, size };
        try { sessionStorage.setItem(KEY, JSON.stringify(info)); } catch (_) { /* 괜찮음 */ }
      } catch (_) { return; }
    }
    if (info.ver) put("ver", info.ver);
    // 새 기능 칸 = data-since 판이 릴리스되면 보임 (그 전엔 숨김 · set_release.py도 같은 규칙으로 HTML의 hidden을 뗌)
    const num = (v) => v.split(".").map((x) => parseInt(x, 10) || 0);
    const ge = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return true; };
    if (info.ver) document.querySelectorAll("[data-since][hidden]").forEach((el) => { if (ge(info.ver, el.dataset.since)) el.hidden = false; });
    // 새 칸이 대신하는 예전 칸 = data-until 판이 릴리스되면 뺌 (0.9.75 역극 · 아카이브 영상)
    if (info.ver) document.querySelectorAll("[data-until]").forEach((el) => { if (ge(info.ver, el.dataset.until)) el.remove(); });
    if (info.size) put("size", Math.round(info.size / 1e6) + "MB");
    if (info.dl) put("dl", info.dl.toLocaleString("ko-KR"));
  })();
})();
