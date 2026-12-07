document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hd = $("header");
addEventListener(
  "scroll",
  () => hd.classList.toggle("s", scrollY > 30),
  { passive: true },
);
hd.classList.toggle("s", scrollY > 30);
$(".burger").onclick = (e) => {
  const n = $("nav");
  n.classList.toggle("open");
  e.currentTarget.setAttribute(
    "aria-expanded",
    n.classList.contains("open"),
  );
};
$$(".dd>a").forEach((a) =>
  a.addEventListener("click", (e) => {
    if (innerWidth <= 980) {
      e.preventDefault();
      a.parentElement.classList.toggle("open");
    }
  }),
);
const io = new IntersectionObserver(
  (es) =>
    es.forEach((x) => {
      if (x.isIntersecting) {
        x.target.classList.add("in");
        io.unobserve(x.target);
      }
    }),
  { threshold: 0.12, rootMargin: "0px 0px -40px" },
);
$$(".rv").forEach((el) => io.observe(el));
const co = new IntersectionObserver((es) =>
  es.forEach((x) => {
    if (!x.isIntersecting) return;
    const el = x.target,
      n = +el.dataset.n,
      s = el.dataset.s || "";
    let t0;
    const f = (t) => {
      t0 ??= t;
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent =
        (n % 1 ? (n * p).toFixed(1) : Math.floor(n * p)) +
        s;
      p < 1 && requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    co.unobserve(el);
  }),
);
$$("[data-n]").forEach((el) => co.observe(el));
// hero particles (paused off-screen, fewer on mobile)
const cv = $("#cv");
if (
  cv &&
  !matchMedia("(prefers-reduced-motion:reduce)").matches
) {
  const c = cv.getContext("2d");
  let w,
    h,
    ps = [],
    run = true;
  const rs = () => {
    w = cv.width = cv.offsetWidth;
    h = cv.height = cv.offsetHeight;
    ps = Array.from(
      { length: innerWidth < 700 ? 26 : 60 },
      () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
      }),
    );
  };
  rs();
  addEventListener("resize", rs);
  new IntersectionObserver((e) => {
    run = e[0].isIntersecting;
    run && dr();
  }).observe(cv);
  function dr() {
    if (!run) return;
    c.clearRect(0, 0, w, h);
    ps.forEach((p, i) => {
      p.x = (p.x + p.vx + w) % w;
      p.y = (p.y + p.vy + h) % h;
      c.fillStyle = "rgba(34,211,197,.8)";
      c.beginPath();
      c.arc(p.x, p.y, 1.8, 0, 7);
      c.fill();
      for (let j = i + 1; j < ps.length; j++) {
        const q = ps[j],
          d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) {
          c.strokeStyle = `rgba(143,107,255,${0.35 - d / 400})`;
          c.beginPath();
          c.moveTo(p.x, p.y);
          c.lineTo(q.x, q.y);
          c.stroke();
        }
      }
    });
    requestAnimationFrame(dr);
  }
  dr();
}
// email
async function send(params) {
  const C = BWF.emailjs;
  if (C.key.startsWith("YOUR_")) {
    location.href = `mailto:${BWF.ownerEmail}?subject=${encodeURIComponent(params.subject)}&body=${encodeURIComponent(params.message)}`;
    return "mailto";
  }
  const go = (to) =>
    fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: C.service,
        template_id: C.template,
        user_id: C.key,
        template_params: { ...params, to_email: to },
      }),
    }).then((r) => {
      if (!r.ok) throw 0;
    });
  await go(params.client_email);
  await go(BWF.ownerEmail);
  return "ok";
}
function note(f, t, err) {
  let m =
    $(".msg", f.parentElement) ||
    f.appendChild(
      Object.assign(document.createElement("div"), {
        className: "msg",
      }),
    );
  m.textContent = t;
  m.className = "msg" + (err ? " err" : "");
  m.style.display = "block";
}
// calculator
const cal = $("#calc");
if (cal) {
  const F = $$("input[name=feat]", cal),
    mode = $("#mode"),
    pages = $("#pages"),
    type = $("#ptype"),
    out = $("#qlist"),
    tot = $("#qtot");
  let Q = {};
  const base = {
    web: { h: 6, pg: 90 },
    app: { h: 30, pg: 140 },
    auto: { h: 8, pg: 0 },
    mkt: { h: 10, pg: 0 },
    brand: { h: 12, pg: 0 },
  };
  function calc() {
    const t = type.value,
      b = base[t],
      H = BWF.hourly;
    let rows = [],
      sum = 0;
    const lab = type.selectedOptions[0].text;
    if (mode.value === "hour") {
      const hrs =
        b.h +
        (t === "web" || t === "app"
          ? +pages.value * (t === "web" ? 2 : 3)
          : 0);
      rows.push([`${lab} (${hrs} hrs × $${H})`, hrs * H]);
      sum += hrs * H;
    } else {
      const n = +pages.value || 1,
        c = b.pg ? b.pg * n : b.h * H;
      rows.push([
        b.pg
          ? `${lab} (${n} pages × $${b.pg})`
          : `${lab} (fixed scope)`,
        c,
      ]);
      sum += c;
    }
    F.filter((x) => x.checked).forEach((x) => {
      const c = +x.dataset.h * H;
      rows.push([x.value, c]);
      sum += c;
    });
    $("#pgrow").style.display =
      t === "web" || t === "app" ? "block" : "none";
    out.innerHTML = rows
      .map(
        (r) =>
          `<li><span>${r[0]}</span><b>$${r[1]}</b></li>`,
      )
      .join("");
    tot.textContent = "$" + sum.toLocaleString();
    Q = { rows, sum, lab };
  }
  cal.addEventListener("input", calc);
  calc();
  cal.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = new FormData(cal),
      msg = `Quote for ${d.get("name")}\nProject: ${Q.lab}\nPreferred start: ${d.get("date")}\n\n${Q.rows.map((r) => r[0] + ": $" + r[1]).join("\n")}\n\nEstimated total: $${Q.sum}\nNotes: ${d.get("notes")}`;
    try {
      const r = await send({
        subject: "Your Buildwith_Faith project quote",
        client_name: d.get("name"),
        client_email: d.get("email"),
        message: msg,
      });
      note(
        cal,
        r === "ok"
          ? "Booked. Your quote is in your inbox and our team has a copy."
          : "Your email app opened with the quote. Press send to confirm your booking.",
      );
    } catch {
      note(
        cal,
        "We could not send the email. Check your connection and try again.",
        1,
      );
    }
  });
}
// consultation / contact forms
$$("form[data-mail]").forEach((f) =>
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const kind = f.dataset.mail;
    const msg = Object.entries(d)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    try {
      const r = await send({
        subject: kind,
        client_name: d.name,
        client_email: d.email,
        message: msg,
      });
      note(
        f,
        r === "ok"
          ? "Done. A confirmation is in your inbox."
          : "Your email app opened. Press send to confirm.",
      );
      if (
        kind.includes("consult") &&
        BWF.gcalBooking &&
        !BWF.gcalBooking.includes("your-appointment")
      )
        setTimeout(
          () => open(BWF.gcalBooking, "_blank"),
          900,
        );
    } catch {
      note(
        f,
        "We could not send your message. Try again or email us directly.",
        1,
      );
    }
  }),
);
// floating widgets
const fab = document.createElement("div");
fab.className = "fab";
const ic = (f) =>
  `<img class="fi" src="${f}" alt="" width="22" height="22">`;
fab.innerHTML = `<a class="f-up" href="${BWF.upwork}" target="_blank" rel="noopener" aria-label="Hire on Upwork">${ic("assets/images/upwork-icon.svg")}<span>Hire on Upwork</span></a><a class="f-wa" href="https://wa.me/${BWF.whatsapp}?text=Hi%20Buildwith_Faith" target="_blank" rel="noopener" aria-label="WhatsApp">${ic("assets/images/whatsapp-svgrepo-com.svg")}<span>WhatsApp</span></a><a class="f-call" href="tel:${BWF.phone}" aria-label="Call">${ic("assets/images/call.svg")}<span>Call us</span></a><button class="f-ai" aria-label="Open AI assistant">${ic("assets/images/chat-svgrepo-com.svg")}<span>Ask Faith AI</span></button>`;
document.body.append(fab);
const ch = document.createElement("div");
ch.className = "chat";
ch.innerHTML = `<header><span>Faith AI assistant</span><button class="x" aria-label="Close">×</button></header><div class="cm" aria-live="polite"><p>Hi, I'm Faith's assistant. Ask about services, pricing, timelines or booking.</p></div><form><input placeholder="Type your question" aria-label="Message"><button class="btn p" style="padding:10px 16px">Send</button></form>`;
document.body.append(ch);
$(".f-ai").onclick = () => {
  ch.classList.add("open");
  fab.style.display = "none";
};
$(".x", ch).onclick = () => {
  ch.classList.remove("open");
  fab.style.display = "flex";
};
const KB = [
  [
    /price|cost|quote|rate|how much/,
    `Our rate is $${BWF.hourly}/hr, or per page for websites. Use the <a href="pricing.html"><u>quote calculator</u></a> for an instant estimate.`,
  ],
  [
    /time|long|week|deliver/,
    "Most websites take 1–4 weeks and apps 4–12 weeks, depending on scope.",
  ],
  [
    /book|consult|call|meet/,
    'You can book a free 30–60 minute consultation on the <a href="consultation.html"><u>consultation page</u></a>.',
  ],
  [
    /app|mobile/,
    "We design and build iOS and Android apps, MVPs, marketplaces and AI-powered products.",
  ],
  [
    /seo|market|ads/,
    "We run SEO, paid ads, funnels, email and conversion optimization.",
  ],
  [
    /ai|automat|bot/,
    "We automate lead capture, CRM workflows, email/SMS, chatbots and reporting.",
  ],
  [/hi|hello|hey/, "Hello! What are you looking to build?"],
];
$("form", ch).onsubmit = (e) => {
  e.preventDefault();
  const i = $("input", ch),
    v = i.value.trim();
  if (!v) return;
  const m = $(".cm", ch);
  m.insertAdjacentHTML("beforeend", `<p class="u"></p>`);
  m.lastChild.textContent = v;
  i.value = "";
  const r = (KB.find((k) => k[0].test(v.toLowerCase())) || [
    0,
    `I'd love to help with that. <a href="contact.html"><u>Message the team</u></a> or chat on WhatsApp.`,
  ])[1];
  setTimeout(() => {
    m.insertAdjacentHTML("beforeend", `<p>${r}</p>`);
    m.scrollTop = m.scrollHeight;
  }, 500);
};
// Hero device tilt (desktop mouse only)
const dvEl = document.querySelector(".dv"),
  heroEl = document.querySelector(".hero");
if (
  dvEl &&
  matchMedia("(hover:hover) and (pointer:fine)").matches &&
  !matchMedia("(prefers-reduced-motion:reduce)").matches
) {
  heroEl.addEventListener("pointermove", (e) => {
    const r = heroEl.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    dvEl.style.setProperty("--ry", -6 + x * 10 + "deg");
    dvEl.style.setProperty("--rx", 3 - y * 8 + "deg");
  });
}

/* Buildwith_Faith multi-step quote form. Edit the PRICING block only. */
(() => {
  const root = document.getElementById("qq");
  if (!root) return;
  /* ================= PRICING (edit me) ================= */
  const CFG = {
    // Price multiplier per $1 of price. NGN is YOUR local rate, not the market rate.
    rate: {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      AUD: 1.52,
      CAD: 1.37,
      NGN: 700,
    },
    round: {
      USD: 1,
      EUR: 5,
      GBP: 5,
      AUD: 5,
      CAD: 5,
      NGN: 500,
    }, // prices round to this step
    cap: 25, // max suggested pages/screens for a budget
    // n=name, u=unit, p=price per unit (USD), b=setup fee (USD), from=lowest budget tier index offered
    svc: {
      web: {
        n: "Website",
        u: "page",
        p: 50,
        b: 100,
        from: 0,
      },
      app: {
        n: "Mobile app",
        u: "screen",
        p: 80,
        b: 300,
        from: 3,
      },
      auto: {
        n: "AI automation",
        u: "workflow",
        p: 100,
        b: 100,
        from: 1,
      },
      mkt: {
        n: "Digital marketing",
        u: "channel",
        p: 100,
        b: 50,
        from: 0,
      },
      brand: {
        n: "Branding",
        u: "deliverable",
        p: 60,
        b: 90,
        from: 0,
      },
    },
    // extra features: [name, USD price]
    ex: {
      seo: ["SEO setup", 40],
      copy: ["Professional copywriting", 60],
      blog: ["Blog / CMS", 60],
      ana: ["Analytics & tracking", 30],
      mail: ["Email & CRM automation", 80],
      bot: ["AI chatbot", 120],
      book: ["Booking system", 150],
      acc: ["User accounts & login", 200],
      ecom: ["E-commerce & payments", 300],
      brand: ["Logo & brand kit", 150],
      lang: ["Multi-language", 120],
      care: ["1 month maintenance", 60],
    },
    // extras pre-selected for each budget tier (by tier number, 0 = lowest)
    inc: [
      [],
      [],
      ["seo", "copy"],
      ["seo", "copy", "blog"],
      ["seo", "copy", "blog", "ana"],
      ["seo", "copy", "blog", "ana", "mail"],
      ["seo", "copy", "blog", "ana", "mail", "book"],
      ["seo", "copy", "blog", "ana", "mail", "book", "bot"],
      [
        "seo",
        "copy",
        "blog",
        "ana",
        "mail",
        "book",
        "bot",
        "acc",
        "care",
      ],
      [
        "seo",
        "copy",
        "blog",
        "ana",
        "mail",
        "book",
        "bot",
        "acc",
        "care",
        "ecom",
        "brand",
        "lang",
      ],
    ],
    usd: [
      [150, 200],
      [200, 350],
      [350, 500],
      [500, 750],
      [750, 1000],
      [1000, 1500],
      [1500, 2500],
      [2500, 5000],
      [5000, 10000],
      [10000, Infinity],
    ],
    ngn: [
      [80000, 150000],
      [150000, 350000],
      [350000, 500000],
      [500000, 750000],
      [750000, 1000000],
      [1000000, Infinity],
    ],
    names: {
      USD: "USD – US Dollar",
      NGN: "NGN – Nigerian Naira",
      EUR: "EUR – Euro",
      GBP: "GBP – British Pound",
      AUD: "AUD – Australian Dollar",
      CAD: "CAD – Canadian Dollar",
    },
  };
  /* ===================================================== */
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)];
  const tz =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const S = {
    svc: "web",
    cur: tz === "Africa/Lagos" ? "NGN" : "USD",
    tier: null,
    qty: 1,
    ex: new Set(),
    step: 1,
    cc: "NG",
  };
  const fmt = (v) =>
    new Intl.NumberFormat(
      S.cur === "NGN" ? "en-NG" : "en-US",
      {
        style: "currency",
        currency: S.cur,
        maximumFractionDigits: 0,
      },
    ).format(v);
  const P = (usd) => {
    const r = CFG.round[S.cur];
    return Math.round((usd * CFG.rate[S.cur]) / r) * r;
  };
  const nice = (v) =>
    v < 1000
      ? Math.round(v / 10) * 10
      : v < 10000
        ? Math.round(v / 50) * 50
        : Math.round(v / 100) * 100;
  const tiers = () =>
    S.cur === "USD"
      ? CFG.usd
      : S.cur === "NGN"
        ? CFG.ngn
        : CFG.usd.map(([a, b]) => [
            nice(a * CFG.rate[S.cur]),
            isFinite(b)
              ? nice(b * CFG.rate[S.cur])
              : Infinity,
          ]);
  const label = (t) =>
    isFinite(t[1])
      ? `${fmt(t[0])} – ${fmt(t[1])}`
      : `${fmt(t[0])}+`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function plan() {
    const t = tiers()[S.tier],
      s = CFG.svc[S.svc],
      inc = CFG.inc[S.tier] || [],
      ex = inc.reduce((n, k) => n + P(CFG.ex[k][1]), 0),
      b = P(s.b),
      u = P(s.p),
      hi = isFinite(t[1]) ? t[1] : t[0] * 1.5,
      tg = (t[0] + hi) / 2;
    const q = clamp(
        Math.floor((tg - b - ex) / u),
        1,
        CFG.cap,
      ),
      qm = isFinite(t[1])
        ? clamp(Math.floor((t[1] - b - ex) / u), q, CFG.cap)
        : CFG.cap;
    return { q, qm, inc };
  }
  function lines() {
    const s = CFG.svc[S.svc],
      L = [
        ["Project setup & design", P(s.b)],
        [
          `${S.qty} ${S.qty > 1 ? s.u + "s" : s.u} × ${fmt(P(s.p))}`,
          S.qty * P(s.p),
        ],
      ];
    S.ex.forEach((k) =>
      L.push([CFG.ex[k][0], P(CFG.ex[k][1])]),
    );
    return L;
  }
  const total = () => lines().reduce((a, l) => a + l[1], 0);
  /* ---------- render ---------- */
  function renderSvc() {
    $("#svc").innerHTML = Object.entries(CFG.svc)
      .map(
        ([k, s]) =>
          `<label class="opt"><input type="radio" name="svc" value="${k}" ${k === S.svc ? "checked" : ""}><span><b>${s.n}</b></span></label>`,
      )
      .join("");
  }
  function renderTiers() {
    const f = CFG.svc[S.svc].from;
    $("#tiers").innerHTML = tiers()
      .map((t, i) =>
        i < f
          ? ""
          : `<label class="opt"><input type="radio" name="tier" value="${i}" ${S.tier === i ? "checked" : ""}><span><b>${label(t)}</b></span></label>`,
      )
      .join("");
  }
  function renderScope() {
    if (S.tier == null) return;
    const p = plan(),
      s = CFG.svc[S.svc];
    $("#unit").textContent = s.u + "s";
    $("#qty").value = S.qty;
    $("#hint").textContent =
      `Recommended for your budget: ${p.q}${p.qm > p.q ? "–" + p.qm : ""} ${s.u}${p.qm > 1 ? "s" : ""}. Each extra ${s.u} adds ${fmt(P(s.p))}.`;
    $("#extras").innerHTML = Object.entries(CFG.ex)
      .map(
        ([k, [n, c]]) =>
          `<label class="chk"><input type="checkbox" value="${k}" ${S.ex.has(k) ? "checked" : ""}>${n}${p.inc.includes(k) ? ' <em class="inc">suggested</em>' : ""}<small>+${fmt(P(c))}</small></label>`,
      )
      .join("");
  }
  function est() {
    const q = root.querySelector.bind(root);
    if (S.tier == null) {
      q("#qlist").innerHTML = "";
      q("#qtot").textContent = "—";
      q("#qtot2").textContent = "—";
      q("#qbud").textContent = "";
      q("#qnote").textContent =
        "Choose a budget range to see your estimate.";
      q("#qnote").className = "qn";
      return;
    }
    const t = tiers()[S.tier],
      tot = total();
    q("#qlist").innerHTML = lines()
      .map(
        (l) =>
          `<li><span>${l[0]}</span><b>${fmt(l[1])}</b></li>`,
      )
      .join("");
    q("#qtot").textContent = fmt(tot);
    q("#qtot2").textContent = fmt(tot);
    q("#qbud").textContent = "Your budget: " + label(t);
    const n = q("#qnote");
    n.className = "qn";
    if (isFinite(t[1]) && tot > t[1]) {
      n.textContent =
        "This is above your budget range. Remove an extra or reduce the quantity to fit, or keep it and we will advise on the call.";
      n.className = "qn warn";
    } else if (tot < t[0] * 0.7) {
      n.textContent =
        "Your budget leaves room for more features. We will tailor the rest with you on the call.";
    } else
      n.textContent =
        "This is an estimate. Final scope and price are confirmed after a short call.";
  }
  function show(n, scroll) {
    S.step = n;
    $$("[data-s]").forEach(
      (e) => (e.hidden = +e.dataset.s !== n),
    );
    root.querySelector("#qbar").style.width = n * 20 + "%";
    root.querySelector("#qs").innerHTML = [
      "Project",
      "Budget",
      "Scope",
      "Details",
      "Review",
    ]
      .map(
        (t, i) =>
          `<span class="${i + 1 === n ? "on" : i + 1 < n ? "ok" : ""}">${i + 1}. ${t}</span>`,
      )
      .join("");
    $("#qback").hidden = n === 1;
    $("#qnext").hidden = n === 5;
    $("#qsub").hidden = n !== 5;
    if (n === 3) renderScope();
    if (n === 5) review();
    if (scroll)
      root.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }
  function applyTier() {
    const p = plan();
    S.qty = p.q;
    S.ex = new Set(p.inc);
  }
  /* ---------- country picker ---------- */
  const CC =
    "AF93 AL355 DZ213 AS1684 AD376 AO244 AI1264 AG1268 AR54 AM374 AW297 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BM1441 BT975 BO591 BA387 BW267 BR55 IO246 VG1284 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 KY1345 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1473 GP590 GU1671 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 IT39 JM1876 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1664 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 KP850 MK389 MP1670 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1787 QA974 RE262 RO40 RU7 RW250 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1868 TN216 TR90 TM993 TC1649 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 VI1340 WF681 EH212 YE967 ZM260 ZW263"
      .split(" ")
      .map((x) => ({ c: x.slice(0, 2), d: x.slice(2) }));
  let dn;
  try {
    dn = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {}
  CC.forEach((o) => {
    o.n = (dn && dn.of(o.c)) || o.c;
    o.f = String.fromCodePoint(
      ...[...o.c].map((ch) => 127397 + ch.charCodeAt(0)),
    );
  });
  CC.sort((a, b) => a.n.localeCompare(b.n));
  const lang = (navigator.language || "").split("-")[1];
  S.cc =
    tz === "Africa/Lagos"
      ? "NG"
      : CC.some((o) => o.c === (lang || "").toUpperCase())
        ? lang.toUpperCase()
        : "NG";
  const cur = () => CC.find((o) => o.c === S.cc);
  function ccDraw(q = "") {
    q = q.trim().toLowerCase().replace("+", "");
    const r = CC.filter(
      (o) =>
        !q ||
        o.n.toLowerCase().includes(q) ||
        o.d.startsWith(q) ||
        o.c.toLowerCase() === q,
    ).sort(
      (a, b) =>
        b.n.toLowerCase().startsWith(q) -
        a.n.toLowerCase().startsWith(q),
    );
    $("#ccl").innerHTML =
      r
        .map(
          (o) =>
            `<li role="option" data-c="${o.c}">${o.f} ${o.n} <b>+${o.d}</b></li>`,
        )
        .join("") || '<li class="none">No match</li>';
  }
  function ccSet(c) {
    S.cc = c;
    $("#ccf").textContent = cur().f;
    $("#ccd").textContent = "+" + cur().d;
  }
  function ccToggle(open) {
    $("#ccp").hidden = !open;
    $("#ccb").setAttribute("aria-expanded", open);
    if (open) {
      $("#ccs").value = "";
      ccDraw();
      $("#ccs").focus();
    }
  }
  $("#ccb").onclick = () => ccToggle($("#ccp").hidden);
  $("#ccs").oninput = (e) => ccDraw(e.target.value);
  $("#ccs").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const f = $("#ccl li[data-c]");
      if (f) {
        ccSet(f.dataset.c);
        ccToggle(false);
      }
    }
    if (e.key === "Escape") ccToggle(false);
  };
  $("#ccl").onclick = (e) => {
    const li = e.target.closest("li[data-c]");
    if (li) {
      ccSet(li.dataset.c);
      ccToggle(false);
      $("#qphone").focus();
    }
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".cc")) $("#ccp").hidden = true;
  });
  /* ---------- validation ---------- */
  const msg = (t, err = 1) => {
    const m = root.querySelector("#qmsg");
    m.textContent = t;
    m.className = "msg" + (err ? " err" : "");
    m.style.display = t ? "block" : "none";
  };
  const phone = () =>
    "+" +
    cur().d +
    " " +
    $("#qphone")
      .value.replace(/[^\d]/g, "")
      .replace(/^0+/, "");
  function valid(n) {
    msg("", 0);
    if (n === 2 && S.tier == null) {
      msg("Please choose a budget range to continue.");
      return false;
    }
    if (n === 4) {
      const nm = $("#qname").value.trim(),
        em = $("#qemail").value.trim(),
        ph = $("#qphone").value.replace(/\D/g, "");
      if (nm.length < 2) {
        msg("Please enter your full name.");
        $("#qname").focus();
        return false;
      }
      if (!/^\S+@\S+\.\S+$/.test(em)) {
        msg("Please enter a valid email address.");
        $("#qemail").focus();
        return false;
      }
      if (ph.length < 6 || ph.length > 14) {
        msg(
          "Please enter a valid WhatsApp or phone number (without the country code).",
        );
        $("#qphone").focus();
        return false;
      }
      if (
        $("#qdate").value &&
        $("#qend").value &&
        $("#qend").value < $("#qdate").value
      ) {
        msg(
          "Your preferred end date must be on or after the start date.",
        );
        $("#qend").focus();
        return false;
      }
      if (
        $("#qconsult").checked &&
        (!$("#qcd").value || !$("#qct").value)
      ) {
        msg(
          "Please pick a date and time for your consultation.",
        );
        return false;
      }
    }
    return true;
  }
  function review() {
    const t = tiers()[S.tier],
      L = lines(),
      c = $("#qconsult").checked;
    $("#rev").innerHTML =
      `<ul><li><span>Service</span><b>${CFG.svc[S.svc].n}</b></li><li><span>Budget range</span><b>${label(t)}</b></li>${L.map((l) => `<li><span>${l[0]}</span><b>${fmt(l[1])}</b></li>`).join("")}<li class="t"><span>Estimated total</span><span>${fmt(total())}</span></li><li><span>Name</span><b>${$("#qname").value}</b></li><li><span>Email</span><b>${$("#qemail").value}</b></li><li><span>WhatsApp / phone</span><b>${phone()}</b></li>${$("#qdate").value || $("#qend").value ? `<li><span>Preferred dates</span><b>${$("#qdate").value || "Flexible"} → ${$("#qend").value || "Flexible"}</b></li>` : ""}${c ? `<li><span>Consultation</span><b>${$("#qcd").value} ${$("#qct").value}, ${$("#qcl").value} min (${$("#qctz").value})</b></li>` : ""}</ul><p class="hint" style="margin-top:12px">Pressing book sends the quote to your email and a copy to our team.</p>`;
  }
  /* ---------- time zones ---------- */
  const tzOff = (z) => {
    try {
      return new Intl.DateTimeFormat("en", {
        timeZone: z,
        timeZoneName: "shortOffset",
      })
        .formatToParts(new Date())
        .find((p) => p.type === "timeZoneName")
        .value.replace("GMT", "UTC");
    } catch {
      return "";
    }
  };
  const tzLab = (z) =>
    `${z.replace(/_/g, " ").replace("/", " – ")} (${tzOff(z) || "UTC"})`;
  const inst = (d, t, z) => {
    const g = new Date(`${d}T${t}:00Z`),
      p = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
          timeZone: z,
          hourCycle: "h23",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
          .formatToParts(g)
          .map((x) => [x.type, x.value]),
      );
    return new Date(
      +g -
        (Date.UTC(
          p.year,
          p.month - 1,
          p.day,
          p.hour,
          p.minute,
          p.second,
        ) -
          +g),
    );
  };
  function fillTz() {
    const pop = [
      "Africa/Lagos",
      "Africa/Accra",
      "Africa/Nairobi",
      "Africa/Johannesburg",
      "Africa/Cairo",
      "UTC",
      "Europe/London",
      "Europe/Paris",
      "Europe/Berlin",
      "Europe/Istanbul",
      "Asia/Dubai",
      "Asia/Kolkata",
      "Asia/Singapore",
      "Asia/Hong_Kong",
      "Asia/Tokyo",
      "Australia/Perth",
      "Australia/Sydney",
      "Pacific/Auckland",
      "America/Sao_Paulo",
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Los_Angeles",
      "America/Toronto",
      "America/Vancouver",
    ];
    const all = (
        Intl.supportedValuesOf
          ? Intl.supportedValuesOf("timeZone")
          : []
      ).filter((z) => !pop.includes(z)),
      o = (z) =>
        `<option value="${z}">${tzLab(z)}</option>`;
    $("#qctz").innerHTML =
      `<option value="${tz || "UTC"}">Your time zone: ${tzLab(tz || "UTC")}</option><optgroup label="Popular">${pop.map(o).join("")}</optgroup>${all.length ? `<optgroup label="All time zones">${all.map(o).join("")}</optgroup>` : ""}`;
  }
  /* ---------- submit ---------- */
  async function submit() {
    const t = tiers()[S.tier],
      s = CFG.svc[S.svc],
      L = lines(),
      tot = total(),
      name = $("#qname").value.trim(),
      email = $("#qemail").value.trim(),
      c = $("#qconsult").checked;
    const ref =
        "BWF-" +
        new Date()
          .toISOString()
          .slice(2, 10)
          .replace(/-/g, "") +
        "-" +
        Math.random()
          .toString(36)
          .slice(2, 6)
          .toUpperCase(),
      enc = encodeURIComponent;
    const m = [
      `QUOTE REF: ${ref}`,
      "",
      `Client: ${name}`,
      `Email: ${email}`,
      `WhatsApp / phone: ${phone()}`,
      "",
      `Service: ${s.n}`,
      `Budget range: ${label(t)} (${S.cur})`,
      "",
      "ESTIMATE",
      ...L.map((l) => `- ${l[0]}: ${fmt(l[1])}`),
      `TOTAL: ${fmt(tot)}`,
      "",
      `Preferred start: ${$("#qdate").value || "Flexible"}`,
      `Preferred end: ${$("#qend").value || "Flexible"}`,
      "",
      "PROJECT NOTES",
      $("#qnotes").value.trim() || "-",
    ];
    let cs = null;
    if (c) {
      const z = $("#qctz").value,
        mine = BWF.ownerTz || "Africa/Lagos",
        st = inst($("#qcd").value, $("#qct").value, z),
        en = new Date(+st + $("#qcl").value * 6e4),
        f = (x) =>
          x.toISOString().replace(/[-:]|\.\d{3}/g, ""),
        lt = (x, zn) =>
          x.toLocaleString("en-GB", {
            timeZone: zn,
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        gl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc("Free consultation: " + name)}&dates=${f(st)}/${f(en)}&details=${enc("Project: " + s.n + " | Ref " + ref)}&add=${enc(email + "," + BWF.ownerEmail)}`;
      cs = {
        client: lt(st, z),
        tz: tzLab(z),
        mine: lt(st, mine),
        mineTz: mine,
        len: $("#qcl").value,
        gl,
      };
      m.push(
        "",
        "FREE CONSULTATION REQUEST",
        `Client time: ${cs.client} (${cs.tz}), ${cs.len} minutes`,
        `Your time: ${cs.mine} (${mine})`,
        `Add to Google Calendar: ${gl}`,
      );
    }
    m.push(
      "",
      "This is an estimate. Final scope and price are confirmed after a short call.",
    );
    const b = $("#qsub");
    b.disabled = true;
    b.textContent = "Sending…";
    msg("", 0);
    const cal =
      BWF.gcalBooking &&
      !BWF.gcalBooking.includes("your-appointment")
        ? BWF.gcalBooking
        : BWF.siteUrl
          ? BWF.siteUrl.replace(/\/$/, "") +
            "/consultation.html"
          : "consultation.html";
    const D = {
      ref,
      date: new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      name,
      email,
      phone: phone(),
      service: s.n,
      budget: label(t),
      rows: L.map((l) => [l[0], fmt(l[1])]),
      total: fmt(tot),
      start: $("#qdate").value,
      end: $("#qend").value,
      notes: $("#qnotes").value.trim(),
      consult: cs,
      confirmUrl: cal,
    };
    try {
      const r = await BWFMail.sendQuote(D, m.join("\n"));
      root.querySelector(".box").innerHTML =
        `<div class="qdone"><h3>${r === "ok" ? "Your project is booked ✓" : "Almost done"}</h3><p class="lead" style="margin-inline:auto">${r === "ok" ? `Your quote (${ref}) is on its way to ${email}, and our team has a copy. We will contact you on WhatsApp shortly.` : "Your email app opened with the quote. Press send to complete your booking."}</p><p><b style="font-size:1.6rem;font-family:Sora">${fmt(tot)}</b><br><small>Estimated total</small></p>${c ? `<a class="btn p" href="${cal}" target="_blank" rel="noopener">Confirm my consultation time</a>` : `<a class="btn p" href="${cal}" target="_blank" rel="noopener">Book a free consultation</a>`}</div>`;
    } catch (e) {
      b.disabled = false;
      b.textContent = "Book project & email my quote";
      msg(
        "We could not send your quote. Check your connection and try again.",
      );
    }
  }
  /* ---------- events ---------- */
  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "svc") {
      S.svc = t.value;
      if (S.tier != null && S.tier < CFG.svc[S.svc].from)
        S.tier = null;
      renderTiers();
      if (S.tier != null) applyTier();
    } else if (t.name === "tier") {
      S.tier = +t.value;
      applyTier();
    } else if (t.closest("#extras")) {
      t.checked ? S.ex.add(t.value) : S.ex.delete(t.value);
    } else if (t.id === "qcur") {
      const w = S.cur === "NGN",
        n = t.value === "NGN";
      S.cur = t.value;
      if (w !== n) S.tier = null;
      renderTiers();
      if (S.step === 3) renderScope();
    } else if (t.id === "qconsult") {
      $("#qcw").hidden = !t.checked;
    }
    est();
  });
  $("#qty").addEventListener("input", (e) => {
    S.qty = clamp(parseInt(e.target.value) || 1, 1, 200);
    est();
  });
  $("#qminus").onclick = () => {
    S.qty = clamp(S.qty - 1, 1, 200);
    $("#qty").value = S.qty;
    est();
  };
  $("#qplus").onclick = () => {
    S.qty = clamp(S.qty + 1, 1, 200);
    $("#qty").value = S.qty;
    est();
  };
  $("#qnext").onclick = () => {
    if (valid(S.step)) {
      if (S.step === 3 || S.step === 2) est();
      show(S.step + 1, true);
    }
  };
  $("#qback").onclick = () => {
    msg("", 0);
    show(S.step - 1, true);
  };
  $("#qsub").onclick = submit;
  /* ---------- init ---------- */
  root.querySelector("#qcur").innerHTML = Object.entries(
    CFG.names,
  )
    .map(
      ([k, v]) =>
        `<option value="${k}" ${k === S.cur ? "selected" : ""}>${v}</option>`,
    )
    .join("");
  const cd = new Date().toISOString().slice(0, 10);
  ["#qdate", "#qend", "#qcd"].forEach(
    (i) => ($(i).min = cd),
  );
  fillTz();
  $("#qdate").addEventListener("change", (e) => {
    $("#qend").min = e.target.value || cd;
  });
  renderSvc();
  renderTiers();
  ccSet(S.cc);
  ccDraw();
  show(1);
  est();
  window.__Q = { S, CFG, plan, tiers, total, P };
})();

/* Buildwith_Faith designed quote emails. Load after config.js, before quote.js */
window.BWFMail = (() => {
  const E = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const K = {
    p: "#610070",
    d: "#1d0422",
    t: "#f6e8f9",
    g: "#f2c46d",
    m: "#6e5f73",
    l: "#eadcee",
    x: "#2b1f2e",
  };
  const F = "font-family:Arial,Helvetica,sans-serif;";
  const site = () => (BWF.siteUrl || "").replace(/\/$/, "");
  const logo = () =>
    BWF.logoUrl ||
    (site() ? site() + "/images/logo-white.png" : "");
  const btn = (h, t, o = {}) =>
    `<a href="${E(h)}" target="_blank" style="${F}display:inline-block;padding:14px 28px;border-radius:999px;font-size:15px;font-weight:bold;text-decoration:none;background:${o.bg || K.p};color:${o.fg || "#ffffff"};">${t}</a>`;
  const head = (tag, bg) =>
    `<tr><td style="background:${bg || K.p};padding:24px 32px"><table width="100%" role="presentation" cellpadding="0" cellspacing="0"><tr><td style="${F}">${logo() ? `<img src="${E(logo())}" width="40" height="40" alt="" style="display:inline-block;vertical-align:middle;border:0">` : ""}<span style="color:#ffffff;font-size:20px;font-weight:bold;vertical-align:middle;margin-left:10px">Buildwith_Faith</span></td><td align="right" style="${F}color:${K.g};font-size:12px;letter-spacing:2px;font-weight:bold">${tag}</td></tr></table></td></tr>`;
  const shell = (pre, inner) =>
    `<!doctype html><html><body style="margin:0;padding:0;background:#f7f4ef"><span style="display:none;max-height:0;overflow:hidden;opacity:0">${E(pre)}</span><table width="100%" role="presentation" cellpadding="0" cellspacing="0" style="background:#f7f4ef"><tr><td align="center" style="padding:24px 12px"><table width="600" role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">${inner}</table></td></tr></table></body></html>`;
  const sec = (h) =>
    `<tr><td style="${F}padding:14px 32px;color:${K.x};font-size:15px;line-height:1.6">${h}</td></tr>`;
  const lab = (t) =>
    `<div style="${F}font-size:12px;letter-spacing:2px;font-weight:bold;color:${K.p};margin-bottom:10px">${t}</div>`;
  const items = (rows, total) =>
    `<table width="100%" role="presentation" cellpadding="0" cellspacing="0" style="${F}font-size:15px;color:${K.x}"><tr><td style="padding:8px 0;border-bottom:2px solid ${K.p};font-size:12px;letter-spacing:1px;color:${K.m}">DESCRIPTION</td><td align="right" style="padding:8px 0;border-bottom:2px solid ${K.p};font-size:12px;letter-spacing:1px;color:${K.m}">AMOUNT</td></tr>${rows.map((r) => `<tr><td style="padding:12px 0;border-bottom:1px solid ${K.l}">${E(r[0])}</td><td align="right" style="padding:12px 0;border-bottom:1px solid ${K.l};white-space:nowrap">${E(r[1])}</td></tr>`).join("")}<tr><td style="padding:16px 14px;background:${K.t};font-weight:bold;color:${K.p};font-size:16px">Estimated total</td><td align="right" style="padding:16px 14px;background:${K.t};font-weight:bold;color:${K.p};font-size:20px;white-space:nowrap">${E(total)}</td></tr></table>`;
  const kv = (a) =>
    `<table width="100%" role="presentation" cellpadding="0" cellspacing="0" style="${F}font-size:14px">${a
      .filter((x) => x[1])
      .map(
        (x) =>
          `<tr><td style="padding:7px 0;color:${K.m};width:38%;vertical-align:top">${x[0]}</td><td style="padding:7px 0;color:${K.x};font-weight:bold">${E(x[1])}</td></tr>`,
      )
      .join("")}</table>`;
  const notes = (n) =>
    n
      ? `<div style="${F}margin-top:12px;padding:14px 16px;background:#faf6fb;border-radius:10px;font-size:14px;line-height:1.6;color:${K.x}"><b style="color:${K.m};font-size:12px;letter-spacing:1px">PROJECT NOTES</b><br>${E(n).replace(/\n/g, "<br>")}</div>`
      : "";
  const box = (inner, accent) =>
    `<table width="100%" role="presentation" cellpadding="0" cellspacing="0" style="background:#fff8e8;border-left:4px solid ${accent || K.g};border-radius:8px"><tr><td style="${F}padding:20px 22px;color:${K.x};font-size:14px;line-height:1.6">${inner}</td></tr></table>`;
  const dates = (D) =>
    D.start || D.end
      ? `${D.start || "Flexible"} to ${D.end || "Flexible"}`
      : "";
  const foot = () =>
    `<tr><td style="${F}background:${K.d};padding:26px 32px;color:#cdb4d3;font-size:13px;line-height:1.7"><b style="color:#ffffff;font-size:15px">Questions?</b><br>Reply to this email or chat with us on WhatsApp.<br><br>${btn("https://wa.me/" + (BWF.whatsapp || ""), "Chat on WhatsApp", { bg: K.g, fg: K.d })}<br><br>Buildwith_Faith · Websites, apps, AI automation &amp; digital marketing<br>${E(BWF.ownerEmail)} · ${E(BWF.phone)}</td></tr>`;
  const client = (D) => {
    const first = E((D.name || "").split(" ")[0]);
    const cons = D.consult
      ? box(
          `${lab("FREE CONSULTATION REQUEST")}<div style="font-size:18px;font-weight:bold;color:${K.d}">${E(D.consult.client)}</div><div style="color:${K.m}">${E(D.consult.tz)} · ${E(D.consult.len)} minutes</div><p style="margin:12px 0 16px">We have received your requested time. Confirm your slot on our calendar to lock it in and receive your Google Calendar invitation.</p>${btn(D.confirmUrl, "Confirm my consultation time")}`,
        )
      : box(
          `${lab("FREE CONSULTATION")}<div style="font-size:17px;font-weight:bold;color:${K.d}">Want to talk it through?</div><p style="margin:8px 0 16px">Book a free 30 to 60 minute call to go over your project, scope and timeline.</p>${btn(D.confirmUrl, "Book my free consultation")}`,
        );
    const step = (n, t) =>
      `<tr><td width="38" valign="top" style="padding:6px 0"><div style="${F}width:28px;height:28px;line-height:28px;text-align:center;border-radius:14px;background:${K.p};color:#fff;font-weight:bold;font-size:14px">${n}</div></td><td style="${F}padding:6px 0 6px 6px;font-size:14px;color:${K.x}">${t}</td></tr>`;
    return shell(
      `Your quote ${D.ref}: ${D.total}`,
      head("PROJECT QUOTE") +
        sec(
          `<div style="font-size:24px;font-weight:bold;color:${K.d};margin-bottom:8px">Thank you, ${first}.</div>We have received your project request. Here is your estimate, and what happens next.<table width="100%" role="presentation" style="margin-top:16px;${F}font-size:13px;color:${K.m}"><tr><td>Quote reference<br><b style="color:${K.x};font-size:15px">${E(D.ref)}</b></td><td align="right">Date<br><b style="color:${K.x};font-size:15px">${E(D.date)}</b></td></tr></table>`,
        ) +
        sec(
          lab("YOUR QUOTE") +
            items(D.rows, D.total) +
            `<div style="font-size:12px;color:${K.m};margin-top:10px">Your budget range: ${E(D.budget)}. This is an estimate. Final scope and price are confirmed after a short call.</div>`,
        ) +
        sec(
          lab("PROJECT DETAILS") +
            kv([
              ["Service", D.service],
              ["Budget range", D.budget],
              ["Preferred dates", dates(D)],
              ["WhatsApp / phone", D.phone],
              ["Email", D.email],
            ]) +
            notes(D.notes),
        ) +
        sec(cons) +
        sec(
          lab("WHAT HAPPENS NEXT") +
            `<table role="presentation" cellpadding="0" cellspacing="0" width="100%">${step(1, "We review your request within one business day.")}${step(2, "We contact you on WhatsApp or email to confirm scope.")}${step(3, "You approve the final quote and we start building.")}</table>`,
        ) +
        foot(),
    );
  };
  const owner = (D) => {
    const wa = String(D.phone).replace(/\D/g, "");
    const cons = D.consult
      ? box(
          `${lab("FREE CONSULTATION REQUESTED")}<div style="font-size:17px;font-weight:bold;color:${K.d}">${E(D.consult.client)}</div><div style="color:${K.m}">Client time: ${E(D.consult.tz)} · ${E(D.consult.len)} min</div><div style="margin:6px 0 16px"><b>Your time:</b> ${E(D.consult.mine)} (${E(D.consult.mineTz)})</div>${btn(D.consult.gl, "Add to Google Calendar")}<div style="font-size:12px;color:${K.m};margin-top:10px">This creates the event and invites the client.</div>`,
        )
      : "";
    return shell(
      `New booking from ${D.name}: ${D.total}`,
      head("NEW BOOKING", K.d) +
        sec(
          `<div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:${K.p}">NEW QUOTE BOOKING</div><div style="font-size:24px;font-weight:bold;color:${K.d};margin:6px 0">${E(D.name)}</div><table width="100%" role="presentation" style="${F}"><tr><td style="font-size:13px;color:${K.m}">${E(D.service)} · ${E(D.budget)}<br>Ref ${E(D.ref)} · ${E(D.date)}</td><td align="right" style="font-size:26px;font-weight:bold;color:${K.p};white-space:nowrap">${E(D.total)}</td></tr></table>`,
        ) +
        sec(
          lab("CONTACT THE CLIENT") +
            kv([
              ["Email", D.email],
              ["WhatsApp / phone", D.phone],
            ]) +
            `<div style="margin-top:14px">${btn("mailto:" + D.email + "?subject=" + encodeURIComponent("Your project quote " + D.ref), "Reply by email")}&nbsp; ${btn("https://wa.me/" + wa, "WhatsApp client", { bg: "#1faa59" })}</div>`,
        ) +
        (cons ? sec(cons) : "") +
        sec(
          lab("QUOTE BREAKDOWN") + items(D.rows, D.total),
        ) +
        sec(
          lab("PROJECT DETAILS") +
            kv([["Preferred dates", dates(D)]]) +
            notes(D.notes),
        ) +
        `<tr><td style="${F}background:${K.d};padding:18px 32px;color:#cdb4d3;font-size:12px">Sent automatically from your website quote form.</td></tr>`,
    );
  };
  const post = (to, subject, html, replyTo) => {
    const C = BWF.emailjs;
    return fetch(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: C.service,
          template_id: C.quoteTemplate || C.template,
          user_id: C.key,
          template_params: {
            to_email: to,
            subject,
            html,
            reply_to: replyTo,
          },
        }),
      },
    ).then((r) => {
      if (!r.ok) throw new Error("EmailJS " + r.status);
    });
  };
  async function sendQuote(D, plain) {
    const C = BWF.emailjs;
    if (C.key.startsWith("YOUR_")) {
      location.href = `mailto:${BWF.ownerEmail}?subject=${encodeURIComponent("Project quote " + D.ref + " – " + D.name)}&body=${encodeURIComponent(plain)}`;
      return "mailto";
    }
    await post(
      D.email,
      `Your Buildwith_Faith project quote (${D.ref})`,
      client(D),
      BWF.ownerEmail,
    );
    const o = () =>
      post(
        BWF.ownerEmail,
        `New quote booking: ${D.name} · ${D.total} (${D.ref})`,
        owner(D),
        D.email,
      );
    try {
      await o();
    } catch {
      try {
        await o();
      } catch (e) {
        console.warn("Owner copy failed", e);
      }
    }
    return "ok";
  }

  /* ---------- consultation emails ---------- */
  const stp = (n, t) =>
    `<tr><td width="38" valign="top" style="padding:6px 0"><div style="${F}width:28px;height:28px;line-height:28px;text-align:center;border-radius:14px;background:${K.p};color:#fff;font-weight:bold;font-size:14px">${n}</div></td><td style="${F}padding:6px 0 6px 6px;font-size:14px;color:${K.x}">${t}</td></tr>`;
  const consultClient = (D) => {
    const c = D.consult,
      first = E((D.name || "").split(" ")[0]);
    return shell(
      `Consultation request ${D.ref}: ${c.client}`,
      head("CONSULTATION REQUEST") +
        sec(
          `<div style="font-size:24px;font-weight:bold;color:${K.d};margin-bottom:8px">Thank you, ${first}.</div>We have received your request for a free consultation. We will confirm your slot shortly.<table width="100%" role="presentation" style="margin-top:16px;${F}font-size:13px;color:${K.m}"><tr><td>Reference<br><b style="color:${K.x};font-size:15px">${E(D.ref)}</b></td><td align="right">Date<br><b style="color:${K.x};font-size:15px">${E(D.date)}</b></td></tr></table>`,
        ) +
        sec(
          box(
            `${lab("REQUESTED TIME")}<div style="font-size:18px;font-weight:bold;color:${K.d}">${E(c.client)}</div><div style="color:${K.m}">${E(c.tz)} · ${E(c.len)} minutes</div><div style="margin-top:14px"><span style="display:inline-block;padding:6px 14px;border-radius:999px;background:#ffffff;border:1px solid ${K.g};font-size:12px;font-weight:bold;letter-spacing:1px;color:${K.p}">AWAITING CONFIRMATION</span></div>`,
          ),
        ) +
        sec(
          lab("YOUR REQUEST") +
            kv([
              ["Topic", D.topic],
              ["Requested time", c.client],
              ["Time zone", c.tz],
              ["Length", c.len + " minutes"],
              ["WhatsApp / phone", D.phone],
              ["Email", D.email],
            ]) +
            notes(D.notes),
        ) +
        sec(
          lab("WHAT HAPPENS NEXT") +
            `<table role="presentation" cellpadding="0" cellspacing="0" width="100%">${stp(1, "We review your request, usually within one business day.")}${stp(2, "Once confirmed, you receive a Google Calendar invitation with the date and time.")}${stp(3, "We meet and talk through your project, goals and budget.")}</table>`,
        ) +
        foot(),
    );
  };
  const consultOwner = (D) => {
    const c = D.consult,
      wa = String(D.phone).replace(/\D/g, "");
    return shell(
      `New consultation request from ${D.name}`,
      head("NEW CONSULTATION", K.d) +
        sec(
          `<div style="font-size:12px;letter-spacing:2px;font-weight:bold;color:${K.p}">FREE CONSULTATION REQUEST</div><div style="font-size:24px;font-weight:bold;color:${K.d};margin:6px 0">${E(D.name)}</div><div style="${F}font-size:13px;color:${K.m}">${E(D.topic)} · Ref ${E(D.ref)} · ${E(D.date)}</div>`,
        ) +
        sec(
          box(
            `${lab("REQUESTED TIME")}<div style="font-size:18px;font-weight:bold;color:${K.d}">${E(c.client)}</div><div style="color:${K.m}">Client time: ${E(c.tz)} · ${E(c.len)} min</div><div style="margin:6px 0 16px"><b>Your time:</b> ${E(c.mine)} (${E(c.mineTz)})</div>${btn(c.gl, "Confirm &amp; add to Google Calendar")}<div style="font-size:12px;color:${K.m};margin-top:12px;line-height:1.5">Google Calendar opens with the client already invited. Check the time, then press <b>Save</b> and choose <b>Send</b> so the client receives the confirmation invitation.</div>`,
          ),
        ) +
        sec(
          lab("CONTACT THE CLIENT") +
            kv([
              ["Email", D.email],
              ["WhatsApp / phone", D.phone],
            ]) +
            `<div style="margin-top:14px">${btn("mailto:" + D.email + "?subject=" + encodeURIComponent("Your free consultation " + D.ref), "Reply by email")}&nbsp; ${btn("https://wa.me/" + wa, "WhatsApp client", { bg: "#1faa59" })}</div>`,
        ) +
        sec(
          lab("REQUEST DETAILS") +
            kv([
              ["Topic", D.topic],
              ["Length", c.len + " minutes"],
            ]) +
            notes(D.notes),
        ) +
        `<tr><td style="${F}background:${K.d};padding:18px 32px;color:#cdb4d3;font-size:12px">Sent automatically from your website consultation form.</td></tr>`,
    );
  };
  async function sendConsult(D, plain) {
    const C = BWF.emailjs;
    if (C.key.startsWith("YOUR_")) {
      location.href = `mailto:${BWF.ownerEmail}?subject=${encodeURIComponent("Consultation request " + D.ref + " – " + D.name)}&body=${encodeURIComponent(plain)}`;
      return "mailto";
    }
    await post(
      D.email,
      `We received your consultation request (${D.ref})`,
      consultClient(D),
      BWF.ownerEmail,
    );
    const o = () =>
      post(
        BWF.ownerEmail,
        `New consultation request: ${D.name} · ${D.consult.client} (${D.ref})`,
        consultOwner(D),
        D.email,
      );
    try {
      await o();
    } catch {
      try {
        await o();
      } catch (e) {
        console.warn("Owner copy failed", e);
      }
    }
    return "ok";
  }
  return {
    client,
    owner,
    sendQuote,
    consultClient,
    consultOwner,
    sendConsult,
  };
})();

/* Buildwith_Faith consultation form. Load after config.js, main.js and emails.js */
(() => {
  const root = document.getElementById("cf");
  if (!root) return;
  const $ = (s) => root.querySelector(s),
    enc = encodeURIComponent;
  const tz =
    Intl.DateTimeFormat().resolvedOptions().timeZone ||
    "UTC";
  /* ---- time zones ---- */
  const tzOff = (z) => {
    try {
      return new Intl.DateTimeFormat("en", {
        timeZone: z,
        timeZoneName: "shortOffset",
      })
        .formatToParts(new Date())
        .find((p) => p.type === "timeZoneName")
        .value.replace("GMT", "UTC");
    } catch {
      return "";
    }
  };
  const tzLab = (z) =>
    `${z.replace(/_/g, " ").replace("/", " – ")} (${tzOff(z) || "UTC"})`;
  const inst = (d, t, z) => {
    const g = new Date(`${d}T${t}:00Z`),
      p = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
          timeZone: z,
          hourCycle: "h23",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
          .formatToParts(g)
          .map((x) => [x.type, x.value]),
      );
    return new Date(
      +g -
        (Date.UTC(
          p.year,
          p.month - 1,
          p.day,
          p.hour,
          p.minute,
          p.second,
        ) -
          +g),
    );
  };
  const pop = [
    "Africa/Lagos",
    "Africa/Accra",
    "Africa/Nairobi",
    "Africa/Johannesburg",
    "Africa/Cairo",
    "UTC",
    "Europe/London",
    "Europe/Paris",
    "Europe/Berlin",
    "Europe/Istanbul",
    "Asia/Dubai",
    "Asia/Kolkata",
    "Asia/Singapore",
    "Asia/Hong_Kong",
    "Asia/Tokyo",
    "Australia/Perth",
    "Australia/Sydney",
    "Pacific/Auckland",
    "America/Sao_Paulo",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Toronto",
    "America/Vancouver",
  ];
  const all = (
      Intl.supportedValuesOf
        ? Intl.supportedValuesOf("timeZone")
        : []
    ).filter((z) => !pop.includes(z)),
    o = (z) => `<option value="${z}">${tzLab(z)}</option>`;
  $("#ctz").innerHTML =
    `<option value="${tz}">Your time zone: ${tzLab(tz)}</option><optgroup label="Popular">${pop.map(o).join("")}</optgroup>${all.length ? `<optgroup label="All time zones">${all.map(o).join("")}</optgroup>` : ""}`;
  /* ---- country picker ---- */
  const CC =
    "AF93 AL355 DZ213 AS1684 AD376 AO244 AI1264 AG1268 AR54 AM374 AW297 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BM1441 BT975 BO591 BA387 BW267 BR55 IO246 VG1284 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 KY1345 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1473 GP590 GU1671 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 IT39 JM1876 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1664 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 KP850 MK389 MP1670 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1787 QA974 RE262 RO40 RU7 RW250 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1868 TN216 TR90 TM993 TC1649 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 VI1340 WF681 EH212 YE967 ZM260 ZW263"
      .split(" ")
      .map((x) => ({ c: x.slice(0, 2), d: x.slice(2) }));
  let dn;
  try {
    dn = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {}
  CC.forEach((o) => {
    o.n = (dn && dn.of(o.c)) || o.c;
    o.f = String.fromCodePoint(
      ...[...o.c].map((ch) => 127397 + ch.charCodeAt(0)),
    );
  });
  CC.sort((a, b) => a.n.localeCompare(b.n));
  const lang = (navigator.language || "").split("-")[1];
  let cc =
    tz === "Africa/Lagos"
      ? "NG"
      : CC.some((o) => o.c === (lang || "").toUpperCase())
        ? lang.toUpperCase()
        : "NG";
  const cur = () => CC.find((o) => o.c === cc);
  function ccDraw(q = "") {
    q = q.trim().toLowerCase().replace("+", "");
    const r = CC.filter(
      (o) =>
        !q ||
        o.n.toLowerCase().includes(q) ||
        o.d.startsWith(q) ||
        o.c.toLowerCase() === q,
    ).sort(
      (a, b) =>
        b.n.toLowerCase().startsWith(q) -
        a.n.toLowerCase().startsWith(q),
    );
    $("#ccl").innerHTML =
      r
        .map(
          (o) =>
            `<li role="option" data-c="${o.c}">${o.f} ${o.n} <b>+${o.d}</b></li>`,
        )
        .join("") || '<li class="none">No match</li>';
  }
  function ccSet(c) {
    cc = c;
    $("#ccf").textContent = cur().f;
    $("#ccd").textContent = "+" + cur().d;
  }
  function ccToggle(open) {
    $("#ccp").hidden = !open;
    $("#ccb").setAttribute("aria-expanded", open);
    if (open) {
      $("#ccs").value = "";
      ccDraw();
      $("#ccs").focus();
    }
  }
  $("#ccb").onclick = () => ccToggle($("#ccp").hidden);
  $("#ccs").oninput = (e) => ccDraw(e.target.value);
  $("#ccs").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const f = $("#ccl li[data-c]");
      if (f) {
        ccSet(f.dataset.c);
        ccToggle(false);
      }
    }
    if (e.key === "Escape") ccToggle(false);
  };
  $("#ccl").onclick = (e) => {
    const li = e.target.closest("li[data-c]");
    if (li) {
      ccSet(li.dataset.c);
      ccToggle(false);
      $("#cphone").focus();
    }
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".cc")) $("#ccp").hidden = true;
  });
  ccSet(cc);
  ccDraw();
  $("#cdate").min = new Date().toISOString().slice(0, 10);
  /* ---- submit ---- */
  const msg = (t) => {
    const m = $("#cmsg");
    m.textContent = t;
    m.className = "msg err";
    m.style.display = t ? "block" : "none";
  };
  const phone = () =>
    "+" +
    cur().d +
    " " +
    $("#cphone")
      .value.replace(/\D/g, "")
      .replace(/^0+/, "");
  $("#csub").onclick = async () => {
    msg("");
    const name = $("#cname").value.trim(),
      email = $("#cemail").value.trim(),
      ph = $("#cphone").value.replace(/\D/g, ""),
      d = $("#cdate").value,
      t = $("#ctime").value,
      z = $("#ctz").value;
    if (name.length < 2)
      return msg("Please enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(email))
      return msg("Please enter a valid email address.");
    if (ph.length < 6 || ph.length > 14)
      return msg(
        "Please enter a valid WhatsApp or phone number (without the country code).",
      );
    if (!d || !t)
      return msg(
        "Please choose a preferred date and time.",
      );
    const st = inst(d, t, z);
    if (st < new Date())
      return msg(
        "Please choose a date and time in the future.",
      );
    const len = $("#clen").value,
      en = new Date(+st + len * 6e4),
      mine = BWF.ownerTz || "Africa/Lagos",
      topic = $("#ctopic").value,
      notes = $("#cnotes").value.trim();
    const ref =
      "CON-" +
      new Date()
        .toISOString()
        .slice(2, 10)
        .replace(/-/g, "") +
      "-" +
      Math.random().toString(36).slice(2, 6).toUpperCase();
    const f = (x) =>
        x.toISOString().replace(/[-:]|\.\d{3}/g, ""),
      lt = (x, zn) =>
        x.toLocaleString("en-GB", {
          timeZone: zn,
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
    const when = lt(st, z),
      gl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc("Confirmed: Free consultation with Buildwith_Faith")}&dates=${f(st)}/${f(en)}&details=${enc(`Hi ${name.split(" ")[0]}, your free consultation with Buildwith_Faith is confirmed.\nTopic: ${topic}\nTime: ${when} (${tzLab(z)})\n\nWe will talk through your project, goals and budget.`)}&add=${enc(email)}`;
    const D = {
      ref,
      date: new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      name,
      email,
      phone: phone(),
      topic,
      notes,
      consult: {
        client: when,
        tz: tzLab(z),
        mine: lt(st, mine),
        mineTz: mine,
        len,
        gl,
      },
    };
    const plain = [
      `CONSULTATION REF: ${ref}`,
      "",
      `Client: ${name}`,
      `Email: ${email}`,
      `WhatsApp / phone: ${D.phone}`,
      `Topic: ${topic}`,
      `Requested: ${when} (${tzLab(z)}), ${len} minutes`,
      `Your time: ${D.consult.mine} (${mine})`,
      "",
      `Notes: ${notes || "-"}`,
      "",
      `Confirm and add to Google Calendar: ${gl}`,
    ].join("\n");
    const b = $("#csub");
    b.disabled = true;
    b.textContent = "Sending…";
    try {
      const r = await BWFMail.sendConsult(D, plain);
      root.innerHTML = `<div class="qdone"><h3>${r === "ok" ? "Request received ✓" : "Almost done"}</h3><p class="lead" style="margin-inline:auto">${r === "ok" ? `Thank you, ${E(name.split(" ")[0])}. A confirmation is on its way to ${E(email)}. Once we confirm your slot, you will get a Google Calendar invitation.` : "Your email app opened with your request. Press send to complete it."}</p><p><b>${E(when)}</b><br><small>${E(tzLab(z))} · ${len} minutes</small></p><a class="btn p" href="index.html">Back to home</a></div>`;
    } catch (e) {
      b.disabled = false;
      b.textContent = "Request free consultation";
      msg(
        "We could not send your request. Check your connection and try again.",
      );
    }
  };
  const E = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
})();
