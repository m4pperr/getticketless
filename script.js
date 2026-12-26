/* GetTicketless — interactions (shared by every page, one language per page) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const LANG = document.documentElement.lang === "en" ? "en" : "fr";
  const fr = LANG === "fr";
  const CFG = window.GT_CONFIG || {};
  const t = (a, b) => (fr ? a : b);
  const validEmail = v => /^\S+@\S+\.\S+$/.test(v || "");

  /* ---------- Language switch: remember the choice, keep the current section ---------- */
  function rememberLang(lang) {
    try { localStorage.setItem("gt-lang", lang); } catch (e) {}
    document.cookie = `gt-lang=${lang};path=/;max-age=31536000;SameSite=Lax`;
  }
  rememberLang(LANG);
  $$("[data-set-lang]").forEach(a => a.addEventListener("click", () => {
    rememberLang(a.dataset.setLang);
    if (location.hash) a.href = a.getAttribute("href").split("#")[0] + location.hash;
  }));

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", scrollY > 20);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const links = $("#nav-links");
    $("#burger").addEventListener("click", () => links.classList.toggle("open"));
    $$("a", links).forEach(a => a.addEventListener("click", () => links.classList.remove("open")));
  }

  /* ---------- Reveal + counters + bars ---------- */
  const animateCount = el => {
    const target = +el.dataset.count;
    const dur = 1600;
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add("in");
      $$("[data-count]", el).forEach(animateCount);
      $$(".bar i", el).forEach(b => (b.style.width = b.dataset.w + "%"));
      io.unobserve(el);
    });
  }, { threshold: 0.1 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- Service card glow follows cursor ---------- */
  $$(".service").forEach(card => {
    card.addEventListener("mousemove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- Live ticket feed (hero cockpit, demo data) ---------- */
  const feed = {
    fr: [
      ["Camille R.", "Où en est ma commande #48213 ?", "Gorgias", "Amine K.", "il y a 1m", "solved", "✓ Résolu · 1m40"],
      ["James T.", "Can't connect my Stripe account", "Zendesk", "Sarah L.", "il y a 2m", "prog", "⚡ En cours"],
      ["Inès B.", "Demande de remboursement taille M", "Shopify", "Inès S.", "il y a 4m", "solved", "✓ Résolu · 2m10"],
      ["Lucas M.", "Comment exporter mes factures ?", "Intercom", "Yacine M.", "il y a 5m", "new", "● Nouveau"],
      ["Emma W.", "Upgrade to annual enterprise plan", "Zendesk", "Amine K.", "il y a 7m", "solved", "✓ Résolu · 1m15"],
      ["Yanis K.", "Code promo VIP non déduit au panier", "Gorgias", "Sarah L.", "il y a 9m", "prog", "⚡ En cours"],
      ["Chloé D.", "Bug sur l'app iOS v2.4 après update", "Crisp", "Yacine M.", "il y a 12m", "new", "● Nouveau"],
      ["Noah P.", "Need an updated invoice with VAT", "Zendesk", "Inès S.", "il y a 15m", "solved", "✓ Résolu · 48s"],
    ],
    en: [
      ["Camille R.", "Where is my order #48213?", "Gorgias", "Amine K.", "1m ago", "solved", "✓ Solved · 1m40"],
      ["James T.", "Can't connect my Stripe account", "Zendesk", "Sarah L.", "2m ago", "prog", "⚡ In progress"],
      ["Inès B.", "Refund request for size M", "Shopify", "Inès S.", "4m ago", "solved", "✓ Solved · 2m10"],
      ["Lucas M.", "How do I export my invoices?", "Intercom", "Yacine M.", "5m ago", "new", "● New"],
      ["Emma W.", "Upgrade to annual enterprise plan", "Zendesk", "Amine K.", "7m ago", "solved", "✓ Solved · 1m15"],
      ["Yanis K.", "VIP promo code not applied at checkout", "Gorgias", "Sarah L.", "9m ago", "prog", "⚡ In progress"],
      ["Chloé D.", "iOS app v2.4 bug after update", "Crisp", "Yacine M.", "12m ago", "new", "● New"],
      ["Noah P.", "Need an updated invoice with VAT", "Zendesk", "Inès S.", "15m ago", "solved", "✓ Solved · 48s"],
    ],
  };
  const colors = ["#111827", "#1E40AF", "#047857", "#374151", "#6D28D9", "#0369A1"];
  const ticketsEl = $("#tickets");
  if (ticketsEl) {
    const list = feed[LANG];
    let tIdx = 0;
    const ticketHTML = ([name, msg, channel, agent, time, cls, label], i) => `<div class="ticket">
      <div class="avatar" style="background:${colors[i % colors.length]}">${name.split(" ").map(w => w[0]).join("")}</div>
      <div class="ticket-body">
        <div class="ticket-meta">
          <span class="ticket-name">${name}</span>
          <span class="ticket-dot">·</span>
          <span class="ticket-channel ${channel.toLowerCase()}">${channel}</span>
          <span class="ticket-dot">·</span>
          <span class="ticket-time">${time}</span>
        </div>
        <div class="ticket-msg">${msg}</div>
        <div class="ticket-agent">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>${t("Agent dédié", "Dedicated agent")} : <strong>${agent}</strong></span>
        </div>
      </div>
      <span class="tag ${cls}">${label}</span>
    </div>`;
    for (let i = 0; i < 4; i++) ticketsEl.insertAdjacentHTML("beforeend", ticketHTML(list[i], i));
    let solved = 1284;
    setInterval(() => {
      tIdx = (tIdx + 1) % list.length;
      ticketsEl.insertAdjacentHTML("afterbegin", ticketHTML(list[tIdx], tIdx));
      while (ticketsEl.children.length > 5) ticketsEl.lastElementChild.remove();
      solved += Math.floor(Math.random() * 3) + 1;
      const solvedEl = $("#kpi-solved");
      if (solvedEl) solvedEl.textContent = solved.toLocaleString("en-US");
    }, 2800);
  }

  /* ---------- World clocks ---------- */
  if ($("[data-tz]")) {
    const updateClocks = () => $$("[data-tz]").forEach(el => {
      el.textContent = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: el.dataset.tz }).format(new Date());
    });
    updateClocks();
    setInterval(updateClocks, 30000);
  }

  /* ---------- Lead delivery: POST to the configured endpoint, else e-mail fallback ---------- */
  async function sendLead(payload, mail) {
    if (CFG.leadEndpoint) {
      const res = await fetch(CFG.leadEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, locale: LANG, page: location.pathname }),
      });
      if (!res.ok) throw new Error("Lead endpoint answered " + res.status);
      return "sent";
    }
    location.href = `mailto:${mail.to}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`;
    return "mailto";
  }
  const setMsg = (el, ok, text) => { el.style.color = ok ? "var(--success)" : "var(--danger)"; el.textContent = text; };
  const sentText = how => how === "sent"
    ? t("Merci ! Votre demande est bien reçue. Réponse sous 24 h ouvrées.", "Thank you! We've received your request and will reply within one business day.")
    : t("Votre messagerie s'ouvre avec le message prérempli : il ne reste qu'à l'envoyer.", "Your e-mail app is opening with the message pre-filled — just hit send.");
  const failText = () => t(`L'envoi a échoué. Écrivez-nous directement à ${CFG.contactEmail}.`, `Sending failed. Please e-mail us directly at ${CFG.contactEmail}.`);

  /* ---------- ROI simulator ---------- */
  const sim = $("#sim");
  let lastSim = null;
  if (sim && window.GTRoi) {
    const STOPS = [500, 1000, 1500, 2000, 3000, 4000, 5000, 7500, 10000, 15000, 20000, 30000, 40000, 50000];
    const nf = new Intl.NumberFormat(fr ? "fr-FR" : "en-US");
    const eur = n => new Intl.NumberFormat(fr ? "fr-FR" : "en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
    const perMonth = t(" /mois", " /mo");
    const tickets = $("#sim-tickets"), aht = $("#sim-aht"), ai = $("#sim-ai");
    const active = id => $(`#${id} button.active`).dataset.value;
    const fill = r => {
      const p = ((r.value - r.min) / (r.max - r.min)) * 100;
      r.style.background = `linear-gradient(90deg, #111827 ${p}%, #E5E7EB ${p}%)`;
    };

    const readInput = () => ({
      locale: LANG,
      monthlyTickets: STOPS[+tickets.value],
      channels: $$("#sim-channels button.active").map(b => b.dataset.channel),
      coverage: active("sim-coverage"),
      clientRegion: active("sim-region"),
      avgHandlingMinutes: +aht.value,
      aiDeflectionPct: +ai.value,
    });

    function update() {
      const input = readInput();
      const out = window.GTRoi.calculateRoi(input);
      lastSim = { input, output: out };
      const atMax = +tickets.value === STOPS.length - 1;
      $("#sim-tickets-val").textContent = nf.format(input.monthlyTickets) + (atMax ? " +" : "");
      $("#sim-aht-val").textContent = input.avgHandlingMinutes + " min";
      $("#sim-ai-val").textContent = input.aiDeflectionPct + (fr ? " %" : "%");
      $("#sim-annual").textContent = eur(out.annualSavingsEur);
      $("#sim-pct").textContent = t(
        `soit ${out.savingsPercentage} % de moins qu'une équipe interne`,
        `${out.savingsPercentage}% less than an in-house team`
      );
      $("#sim-fte").textContent = nf.format(out.requiredFte);
      $("#sim-weeks").textContent = out.estimatedLaunchWeeks + t(" semaines", " weeks");
      $("#sim-net").textContent = nf.format(out.netMonthlyTickets) + perMonth;
      $("#sim-inhouse").textContent = eur(out.inHouseMonthlyCostEur) + perMonth;
      $("#sim-gt").textContent = eur(out.ticketlessMonthlyCostEur) + perMonth;
      $("#sim-monthly").textContent = eur(out.monthlySavingsEur) + perMonth;
      [tickets, aht, ai].forEach(fill);
    }

    [tickets, aht, ai].forEach(r => r.addEventListener("input", update));
    ["sim-coverage", "sim-region"].forEach(id => $$(`#${id} button`).forEach(b => b.addEventListener("click", () => {
      $$(`#${id} button`).forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      update();
    })));
    $$("#sim-channels button").forEach(b => b.addEventListener("click", () => {
      // At least one channel must stay active
      if (b.classList.contains("active") && $$("#sim-channels button.active").length === 1) return;
      b.classList.toggle("active");
      b.setAttribute("aria-pressed", b.classList.contains("active"));
      update();
    }));
    update();

    const channelNames = { email: "E-mail", chat: "Chat", voice: t("Voix", "Voice"), social: t("Réseaux sociaux", "Social media") };
    const coverageNames = { business_5_7: t("5j/7 heures ouvrées", "5 days, business hours"), extended_7_7: t("7j/7 étendu", "7 days, extended"), "24_7": "24/7" };
    const regionNames = { FR: "France", UK: t("Royaume-Uni", "United Kingdom"), EU_OTHER: t("Benelux / Suisse / UE", "Benelux / Switzerland / EU"), US_CA: t("Amérique du Nord", "North America") };
    const summary = ({ input: i, output: o }) => [
      t("— Ma simulation —", "— My simulation —"),
      `${t("Tickets par mois", "Tickets per month")}: ${nf.format(i.monthlyTickets)}`,
      `${t("Canaux", "Channels")}: ${i.channels.map(c => channelNames[c]).join(", ")}`,
      `${t("Couverture", "Coverage")}: ${coverageNames[i.coverage]}`,
      `${t("Zone", "Region")}: ${regionNames[i.clientRegion]}`,
      `${t("Temps moyen de traitement", "Average handling time")}: ${i.avgHandlingMinutes} min`,
      `${t("Déflexion IA", "AI deflection")}: ${i.aiDeflectionPct} %`,
      "",
      `${t("Agents (ETP) requis", "Agents (FTE) required")}: ${nf.format(o.requiredFte)}`,
      `${t("Coût interne chargé", "In-house fully loaded cost")}: ${eur(o.inHouseMonthlyCostEur)}${perMonth}`,
      `${t("Forfait GetTicketless", "GetTicketless plan")}: ${eur(o.ticketlessMonthlyCostEur)}${perMonth}`,
      `${t("Économie annuelle estimée", "Estimated annual savings")}: ${eur(o.annualSavingsEur)} (${o.savingsPercentage} %)`,
      `${t("Délai de déploiement estimé", "Estimated deployment lead time")}: ${o.estimatedLaunchWeeks} ${t("semaines", "weeks")}`,
    ].join("\n");

    const simForm = $("#sim-form");
    simForm.addEventListener("submit", async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(simForm));
      const msg = $("#sim-msg");
      if (!d.name.trim() || !validEmail(d.email)) {
        return setMsg(msg, false, t("Merci d'indiquer votre nom et un e-mail valide.", "Please enter your name and a valid email."));
      }
      const btn = $("#sim-submit");
      btn.disabled = true;
      try {
        const how = await sendLead(
          { type: "roi_simulation", contact: d, input: lastSim.input, output: lastSim.output },
          {
            to: CFG.contactEmail,
            subject: `${t("Simulation ROI", "ROI simulation")} — ${d.company || d.name}`,
            body: `${t("Nom", "Name")}: ${d.name}\nEmail: ${d.email}\n${t("Entreprise", "Company")}: ${d.company}\nHelpdesk: ${d.helpdesk}\n\n${summary(lastSim)}`,
          }
        );
        setMsg(msg, true, sentText(how));
        if (CFG.bookingUrl) {
          const u = new URL(CFG.bookingUrl);
          u.searchParams.set("name", d.name);
          u.searchParams.set("email", d.email);
          const book = $("#sim-booking");
          book.href = u.href;
          book.hidden = false;
        }
      } catch (err) {
        setMsg(msg, false, failText());
      } finally {
        btn.disabled = false;
      }
    });

    /* Carry the simulation into the contact form when the visitor scrolls on to it */
    const fMsg = $("#f-msg");
    if (fMsg) fMsg.addEventListener("focus", () => { if (!fMsg.value && lastSim) fMsg.value = summary(lastSim) + "\n\n"; }, { once: true });
  }

  /* ---------- FAQ ---------- */
  $$(".faq-item").forEach(item => {
    $(".faq-q", item).addEventListener("click", () => {
      const open = item.classList.contains("open");
      $$(".faq-item.open").forEach(o => { o.classList.remove("open"); $(".faq-a", o).style.maxHeight = 0; });
      if (!open) { item.classList.add("open"); const a = $(".faq-a", item); a.style.maxHeight = a.scrollHeight + "px"; }
    });
  });

  /* ---------- Contact form ---------- */
  const form = $("#contact-form");
  if (form) form.addEventListener("submit", async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const msg = $("#form-msg");
    if (!d.name.trim() || !validEmail(d.email)) {
      return setMsg(msg, false, t("Merci d'indiquer votre nom et un e-mail valide.", "Please enter your name and a valid email."));
    }
    try {
      const how = await sendLead(
        { type: "contact", contact: d },
        {
          to: CFG.contactEmail,
          subject: `${t("Demande de devis", "Quote request")} — ${d.company || d.name}`,
          body: `${t("Nom", "Name")}: ${d.name}\nEmail: ${d.email}\n${t("Entreprise", "Company")}: ${d.company}\nAgents: ${d.agents}\n\n${d.message}`,
        }
      );
      setMsg(msg, true, sentText(how));
      if (how === "sent") form.reset();
    } catch (err) {
      setMsg(msg, false, failText());
    }
  });

  /* ---------- Careers: typing test + application ---------- */
  const typing = $("#typing-test");
  let typingResult = null;
  if (typing) {
    const DURATION = 60;
    const target = $("#typing-target"), input = $("#typing-input"), timeEl = $("#typing-time");
    const text = target.textContent.trim().replace(/\s+/g, " ");
    target.innerHTML = [...text].map(ch => `<span>${ch === " " ? " " : ch}</span>`).join("");
    const chars = $$("span", target);
    let started = 0, timer = null, done = false;

    const score = () => {
      const typed = input.value;
      let correct = 0;
      chars.forEach((s, i) => {
        const ok = typed[i] === text[i];
        s.className = i >= typed.length ? "" : ok ? "ok" : "ko";
        if (i < typed.length && ok) correct++;
      });
      if (typed.length < chars.length) chars[typed.length].className = "cur";
      const minutes = Math.max((Date.now() - started) / 60000, 1 / 60);
      return {
        wpm: Math.round(correct / 5 / minutes),
        accuracy: typed.length ? Math.round((correct / typed.length) * 100) : 100,
      };
    };
    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(timer);
      input.disabled = true;
      typingResult = score();
      $("#typing-wpm").textContent = typingResult.wpm;
      $("#typing-acc").textContent = typingResult.accuracy + (fr ? " %" : "%");
      const wpmField = $("#a-wpm");
      if (wpmField) wpmField.value = `${typingResult.wpm} ${t("mots/min", "WPM")} · ${typingResult.accuracy} %`;
    };
    input.addEventListener("paste", e => e.preventDefault());
    input.addEventListener("input", () => {
      if (done) return;
      if (!started) {
        started = Date.now();
        timer = setInterval(() => {
          const left = DURATION - Math.floor((Date.now() - started) / 1000);
          timeEl.textContent = Math.max(left, 0) + " s";
          if (left <= 0) finish();
        }, 250);
      }
      const s = score();
      $("#typing-wpm").textContent = s.wpm;
      $("#typing-acc").textContent = s.accuracy + (fr ? " %" : "%");
      if (input.value.length >= text.length) finish();
    });
    $("#typing-reset").addEventListener("click", () => {
      clearInterval(timer);
      started = 0; done = false; typingResult = null;
      input.disabled = false; input.value = "";
      chars.forEach(s => (s.className = ""));
      timeEl.textContent = DURATION + " s";
      $("#typing-wpm").textContent = "—";
      $("#typing-acc").textContent = "—";
      input.focus();
    });
  }

  const apply = $("#apply-form");
  if (apply) apply.addEventListener("submit", async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(apply));
    const msg = $("#apply-msg");
    if (!d.name.trim() || !validEmail(d.email)) {
      return setMsg(msg, false, t("Merci d'indiquer votre nom et un e-mail valide.", "Please enter your name and a valid email."));
    }
    try {
      const how = await sendLead(
        { type: "candidate", contact: d, typing: typingResult },
        {
          to: CFG.careersEmail,
          subject: `${t("Candidature — Agent support", "Application — Support agent")} — ${d.name}`,
          body: [
            `${t("Nom", "Name")}: ${d.name}`,
            `Email: ${d.email}`,
            `${t("Téléphone", "Phone")}: ${d.phone}`,
            `${t("Français", "French")}: ${d.french}`,
            `${t("Anglais", "English")}: ${d.english}`,
            `${t("Test de frappe", "Typing test")}: ${d.wpm || t("non passé", "not taken")}`,
            "",
            d.message,
            "",
            t("Pièces à joindre à cet e-mail : CV (PDF) + enregistrement vocal de 60 secondes (présentation en français et en anglais).",
              "Please attach to this e-mail: résumé (PDF) + a 60-second voice recording (introduction in French and English)."),
          ].join("\n"),
        }
      );
      setMsg(msg, true, how === "sent"
        ? t("Merci ! Votre candidature est bien reçue.", "Thank you! We've received your application.")
        : t("Votre messagerie s'ouvre : joignez votre CV et votre enregistrement vocal, puis envoyez.", "Your e-mail app is opening: attach your résumé and voice recording, then send."));
    } catch (err) {
      setMsg(msg, false, t(`L'envoi a échoué. Écrivez-nous à ${CFG.careersEmail}.`, `Sending failed. Please e-mail ${CFG.careersEmail}.`));
    }
  });

  /* ---------- Init ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
