/* =========================================================
   दख्खनचे शिलेदार प्रतिष्ठान — script.js
   Vanilla JS: language toggle, nav, reveal animations, Google Form
   ========================================================= */
/* -----------------------------------------------------------
   CONFIG
   Replace this with your actual Google Form link.
   Every registration / join button uses this single variable.
------------------------------------------------------------ */
const TREK_REGISTRATION_URL = "YOUR_GOOGLE_FORM_URL_HERE";

/* Donor details are emailed to this address (via FormSubmit.co, free, no backend).
   FIRST TIME ONLY: submit the form once yourself and click the activation
   link FormSubmit emails to this address. */
const DONOR_EMAIL = "dakkhancheshiledar@gmail.com";
document.addEventListener("DOMContentLoaded", () => {
  let currentLang = "mr";

  /* ---------------- Gallery (built from assets/js/gallery-data.js) ---------------- */
  const galleryGrid = document.getElementById("galleryGrid");
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbCount = document.getElementById("lbCount");
  let lbItem = null, lbIndex = 0;

  const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const photoUrl = (item, file) => "assets/gallery/" + encodeURIComponent(item.folder) + "/" + encodeURIComponent(file);

  function buildGallery(){
    if (!galleryGrid || !window.GALLERY) return;
    galleryGrid.innerHTML = window.GALLERY.map((item, i) => {
      const has = item.photos && item.photos.length;
      const cover = has
        ? `<img src="${photoUrl(item, item.photos[0])}" alt="${esc(item.mr)}" loading="lazy">`
        : `<div class="gcard__ph"><svg viewBox="0 0 48 48"><path d="M4 40 L16 16 L22 26 L28 10 L44 40 Z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span data-mr="फोटो लवकरच" data-en="Photos coming soon">फोटो लवकरच</span></div>`;
      const count = has && item.photos.length > 1 ? `<span class="gcard__count">${item.photos.length} 📷</span>` : "";
      const date = item.date ? `<span class="gcard__date">${esc(item.date)}</span>` : "";
      const place = item.place ? `<span class="gcard__place" data-mr="📍 ${esc(item.place.mr)}" data-en="📍 ${esc(item.place.en)}">📍 ${esc(item.place.mr)}</span>` : "";
      return `<button type="button" class="gcard${has ? "" : " gcard--empty"}" data-i="${i}">
        <div class="gcard__img">${cover}${count}</div>
        <div class="gcard__body">${date}
          <h3 class="gcard__title" data-mr="${esc(item.mr)}" data-en="${esc(item.en || item.mr)}">${esc(item.mr)}</h3>
          ${place}${has ? '<span class="gcard__arrow">↗</span>' : ""}
        </div></button>`;
    }).join("");
    galleryGrid.querySelectorAll(".gcard").forEach(card => {
      card.addEventListener("click", () => {
        const item = window.GALLERY[+card.dataset.i];
        if (item.photos && item.photos.length) openLightbox(item, 0);
      });
    });
  }

  function showPhoto(){
    lbImg.src = photoUrl(lbItem, lbItem.photos[lbIndex]);
    lbImg.alt = lbItem.mr;
    lbTitle.textContent = currentLang === "en" ? (lbItem.en || lbItem.mr) : lbItem.mr;
    lbCount.textContent = (lbIndex + 1) + " / " + lbItem.photos.length;
  }
  function openLightbox(item, i){
    lbItem = item; lbIndex = i;
    showPhoto();
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function closeLightbox(){
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    lbImg.src = "";
  }
  function stepPhoto(d){
    if (!lbItem) return;
    const n = lbItem.photos.length;
    lbIndex = (lbIndex + d + n) % n;
    showPhoto();
  }
  if (lb){
    document.getElementById("lbClose").addEventListener("click", closeLightbox);
    document.getElementById("lbPrev").addEventListener("click", () => stepPhoto(-1));
    document.getElementById("lbNext").addEventListener("click", () => stepPhoto(1));
    lb.addEventListener("click", e => { if (e.target === lb) closeLightbox(); });
    document.addEventListener("keydown", e => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepPhoto(-1);
      if (e.key === "ArrowRight") stepPhoto(1);
    });
    let tx = null;
    lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", e => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 50) stepPhoto(dx < 0 ? 1 : -1);
      tx = null;
    });
  }
  buildGallery();

  /* ---------------- Language toggle ---------------- */
  const langSwitch = document.getElementById("langSwitch");
  const translatable = document.querySelectorAll("[data-mr]");
  function applyLanguage(lang){
    currentLang = lang;
    document.documentElement.setAttribute("lang", lang);
    translatable.forEach(el => {
      const text = lang === "en" ? el.dataset.en : el.dataset.mr;
      if (text !== undefined) el.innerHTML = text;
    });
    langSwitch.querySelectorAll(".lang-opt").forEach(opt => {
      opt.classList.toggle("is-active", opt.dataset.lang === lang);
    });
    document.title = lang === "en"
      ? "Dakkhanche Shiledar Pratishthaan | Maharashtra Fort Heritage"
      : "दख्खनचे शिलेदार प्रतिष्ठान | दुर्ग-किल्ले, इतिहास, संवर्धन";
  }
  langSwitch.addEventListener("click", () => {
    applyLanguage(currentLang === "mr" ? "en" : "mr");
  });
  /* ---------------- Navbar scroll state ---------------- */
  const navbar = document.getElementById("navbar");
  function onScroll(){
    navbar.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  /* ---------------- Mobile hamburger menu ---------------- */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    hamburger.classList.toggle("is-open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      hamburger.classList.remove("is-open");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });
  /* ---------------- Google Form registration ---------------- */
  function openRegistrationForm(){
    if (!TREK_REGISTRATION_URL || TREK_REGISTRATION_URL === "YOUR_GOOGLE_FORM_URL_HERE"){
      alert(currentLang === "en"
        ? "Registration link will be added soon."
        : "नोंदणीची लिंक लवकरच जोडली जाईल.");
      return;
    }
    window.open(TREK_REGISTRATION_URL, "_blank", "noopener");
  }
  document.querySelectorAll(".trek-register").forEach(btn => {
    btn.addEventListener("click", openRegistrationForm);
  });
  /* ---------------- Join Us form (Formspree) ---------------- */
  (function(){
    const FORMSPREE_URL = "https://formspree.io/f/xwlbkpwv";
    const joinBtn = document.getElementById("joinBtn");
    const modal = document.getElementById("joinModal");
    const form = document.getElementById("joinForm");
    if (!joinBtn || !modal || !form) return;
    const done = document.getElementById("joinDone");
    const errEl = document.getElementById("joinError");
    const submitBtn = document.getElementById("joinSubmit");
    const req = ["jName","jPhone","jEmail","jAddress","jEducation","jProfession"].map(id => document.getElementById(id));
    const [fName, fPhone, fEmail, fAddress, fEdu, fProf] = req;
    const msg = (mr, en) => currentLang === "en" ? en : mr;

    function open(){ modal.hidden = false; document.body.style.overflow = "hidden"; fName.focus(); }
    function close(){ modal.hidden = true; document.body.style.overflow = ""; }
    function fail(input, text){
      req.forEach(i => i.classList.remove("is-invalid"));
      input.classList.add("is-invalid");
      errEl.textContent = text; errEl.hidden = false; input.focus();
    }
    joinBtn.addEventListener("click", () => { form.hidden = false; done.hidden = true; open(); });
    document.getElementById("joinClose").addEventListener("click", close);
    document.getElementById("joinDoneClose").addEventListener("click", close);
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) close(); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.hidden = true;
      const phone = fPhone.value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
      if (fName.value.trim().length < 2) return fail(fName, msg("कृपया आपले पूर्ण नाव लिहा.", "Please enter your full name."));
      if (!/^[6-9]\d{9}$/.test(phone)) return fail(fPhone, msg("कृपया योग्य १० अंकी मोबाईल क्रमांक लिहा.", "Please enter a valid 10-digit mobile number."));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fEmail.value.trim())) return fail(fEmail, msg("कृपया योग्य ईमेल लिहा.", "Please enter a valid email address."));
      if (fAddress.value.trim().length < 3) return fail(fAddress, msg("कृपया सध्याचा पत्ता लिहा.", "Please enter your current address."));
      if (!fEdu.value.trim()) return fail(fEdu, msg("कृपया शिक्षण लिहा.", "Please enter your education."));
      if (!fProf.value.trim()) return fail(fProf, msg("कृपया व्यवसाय / नोकरी लिहा.", "Please enter your profession."));
      req.forEach(i => i.classList.remove("is-invalid"));

      const data = new FormData(form);
      data.set("phone", phone);
      submitBtn.disabled = true;
      const oldLabel = submitBtn.textContent;
      submitBtn.textContent = msg("पाठवत आहे…", "Sending…");
      try {
        const r = await fetch(FORMSPREE_URL, { method: "POST", body: data, headers: { "Accept": "application/json" } });
        if (!r.ok) throw new Error("bad status");
        form.reset(); form.hidden = true; done.hidden = false;
      } catch (err) {
        errEl.textContent = msg("माहिती पाठवता आली नाही. कृपया पुन्हा प्रयत्न करा.", "Could not send your details. Please try again.");
        errEl.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = oldLabel;
      }
    });
  })();
  /* ---------------- Scroll reveal ---------------- */
  const revealTargets = document.querySelectorAll(
    ".section h2, .step, .donate__box, .contact__card, .beginning__grid, .who__grid > *"
  );
  revealTargets.forEach(el => el.setAttribute("data-reveal", ""));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => observer.observe(el));

  /* ---------------- Donation: collect donor details, then show QR ---------------- */
  (function(){
    const form = document.getElementById("donorForm");
    if (!form) return;
    const qrBox = document.getElementById("donateQr");
    const errEl = document.getElementById("donorError");
    const submitBtn = document.getElementById("donorSubmit");
    const fName = document.getElementById("dName");
    const fPhone = document.getElementById("dPhone");
    const fEmail = document.getElementById("dEmail");
    const fAmount = document.getElementById("dAmount");
    const notice = document.getElementById("saveNotice");
    // Warm the QR image in the browser cache so it shows instantly
    new Image().src = "assets/images/donate-qr.jpeg";

    const msg = (mr, en) => currentLang === "en" ? en : mr;
    function fail(input, text){
      [fName, fPhone, fEmail].forEach(i => i.classList.remove("is-invalid"));
      if (input) input.classList.add("is-invalid");
      errEl.textContent = text;
      errEl.hidden = false;
      if (input) input.focus();
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.hidden = true;
      const name = fName.value.trim();
      const phone = fPhone.value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
      const email = fEmail.value.trim();
      const amount = fAmount.value.trim();

      if (name.length < 2) return fail(fName, msg("कृपया आपले पूर्ण नाव लिहा.", "Please enter your full name."));
      if (!/^[6-9]\d{9}$/.test(phone)) return fail(fPhone, msg("कृपया योग्य १० अंकी मोबाईल क्रमांक लिहा.", "Please enter a valid 10-digit mobile number."));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail(fEmail, msg("कृपया योग्य ईमेल लिहा.", "Please enter a valid email address."));
      [fName, fPhone, fEmail].forEach(i => i.classList.remove("is-invalid"));

      // Show the QR + UPI button immediately — saving happens in the background
      const payload = {
        _subject: "New donor — " + name,
        _captcha: "false",
        _template: "table",
        Name: name,
        Phone: phone,
        Email: email,
        Amount: amount || "not specified",
        Time: new Date().toLocaleString("en-IN")
      };
      form.hidden = true;
      qrBox.hidden = false;
      qrBox.scrollIntoView({ behavior: "smooth", block: "center" });
      saveDonor(payload);
    });

    /* ---- background save with timeout + retry queue (donor details are never dropped) ---- */
    const QUEUE_KEY = "dsp_pending_donors";
    const readQueue = () => { try { return JSON.parse(localStorage.getItem(QUEUE_KEY)) || []; } catch (e) { return []; } };
    const writeQueue = (q) => { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch (e) {} };
    async function postDonor(payload){
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
      try {
        const r = await fetch("https://formsubmit.co/ajax/" + DONOR_EMAIL, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
          signal: ctrl.signal
        });
        return r.ok;
      } catch (err) { return false; }
      finally { clearTimeout(timer); }
    }
    async function saveDonor(payload){
      notice.hidden = true;
      if (await postDonor(payload)) return;
      const q = readQueue(); q.push(payload); writeQueue(q);
      notice.textContent = msg(
        "तुमची माहिती सध्या सेव्ह होऊ शकली नाही; ती पुन्हा पाठवली जाईल. तुम्ही देणगी देऊ शकता.",
        "We couldn't save your details just now; we'll retry automatically. You can still donate."
      );
      notice.hidden = false;
    }
    async function flushQueue(){
      const q = readQueue(); if (!q.length) return;
      const left = [];
      for (const p of q) { if (!(await postDonor(p))) left.push(p); }
      writeQueue(left);
    }
    window.addEventListener("online", flushQueue);
    flushQueue();

    document.getElementById("donateBack").addEventListener("click", () => {
      qrBox.hidden = true;
      form.hidden = false;
    });

    const copyBtn = document.getElementById("copyUpi");
    copyBtn.addEventListener("click", async () => {
      const id = document.getElementById("upiId").textContent;
      try { await navigator.clipboard.writeText(id); } catch (err) {}
      const old = copyBtn.textContent;
      copyBtn.textContent = "✓";
      setTimeout(() => { copyBtn.textContent = old; }, 1400);
    });
  })();

  /* ---------------- Visitor counter (tiny, bottom of page) ----------------
     Free hosted counter (counterapi.dev). Counts once per browser session.
     Change COUNTER_NAMESPACE if you want a fresh counter. */
  (function(){
    const box = document.getElementById("visitors");
    const out = document.getElementById("visitorCount");
    if (!box || !out) return;
    const COUNTER_NAMESPACE = "dakkhancheshiledar-site";
    const COUNTER_KEY = "visits";
    const counted = sessionStorage.getItem("ds_counted") === "1";
    const url = "https://api.counterapi.dev/v1/" + COUNTER_NAMESPACE + "/" + COUNTER_KEY + (counted ? "" : "/up");
    fetch(url)
      .then(r => r.json())
      .then(d => {
        if (typeof d.count === "number"){
          out.textContent = d.count.toLocaleString("en-IN");
          box.hidden = false;
          sessionStorage.setItem("ds_counted", "1");
        }
      })
      .catch(() => { /* counter unreachable: stay hidden */ });
  })();

  /* ---------------- Footer year ---------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
