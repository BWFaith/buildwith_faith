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
fab.innerHTML = `<a class="f-up" href="${BWF.upwork}" target="_blank" rel="noopener">⬆<span>Hire on Upwork</span></a><a class="f-wa" href="https://wa.me/${BWF.whatsapp}?text=Hi%20Buildwith_Faith" target="_blank" rel="noopener" aria-label="WhatsApp">💬<span>WhatsApp</span></a><a class="f-call" href="tel:${BWF.phone}" aria-label="Call">📞<span>Call us</span></a><button class="f-ai" aria-label="Open AI assistant">✨<span>Ask Faith AI</span></button>`;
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
