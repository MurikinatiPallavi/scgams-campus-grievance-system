document.addEventListener("DOMContentLoaded", function () {
  var saved = false;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Stop double submissions (they would create duplicate complaints)
  document.querySelectorAll("form[data-once]").forEach(function (form) {
    form.addEventListener("submit", function () {
      var btn = form.querySelector("button[type=submit]");
      if (btn) {
        btn.disabled = true;
        btn.textContent = btn.dataset.busy || "Please wait...";
      }
    });
  });

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var original = btn.textContent;
    btn.addEventListener("click", function () {
      var text = document.querySelector(btn.dataset.copy).textContent.trim();
      navigator.clipboard.writeText(text).then(function () {
        saved = true;
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = original; }, 1800);
      });
    });
  });

  // Reveal or hide the token
  document.querySelectorAll("[data-reveal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.querySelector(btn.dataset.reveal);
      var shown = target.classList.toggle("shown");
      btn.textContent = shown ? "Hide" : "Reveal";
    });
  });

  // Download the receipt as a text file
  document.querySelectorAll("[data-download]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = document.getElementById("cid").textContent.trim();
      var token = document.getElementById("token").textContent.trim();
      var lines = [
        "SCGAMS complaint receipt",
        "",
        "Complaint ID: " + id,
        "Secret token: " + token,
        "",
        "Track your complaint at: " + window.location.origin + "/track/",
        "Keep this file private. Anyone with the ID and token can see this complaint's status."
      ];
      var blob = new Blob([lines.join("\n")], { type: "text/plain" });
      var link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "scgams-receipt.txt";
      link.click();
      URL.revokeObjectURL(link.href);
      saved = true;
    });
  });

  // Warn before leaving the receipt page without saving it
  if (document.querySelector(".receipt:not(.sample)")) {
    window.addEventListener("beforeunload", function (e) {
      if (!saved) { e.preventDefault(); e.returnValue = ""; }
    });
  }

  // Character counter on the description box
  var box = document.getElementById("id_description");
  var counter = document.getElementById("count");
  if (box && counter) {
    var update = function () { counter.textContent = box.value.length + " / " + box.maxLength; };
    box.addEventListener("input", update);
    update();
  }

  // Reload if the browser restores a stale page from the back button
  window.addEventListener("pageshow", function (e) { if (e.persisted) { location.reload(); } });

  // Count-up numbers on the home page
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    if (reduceMotion || target === 0) { el.textContent = target; return; }
    var start = null;
    function tick(ts) {
      if (start === null) { start = ts; }
      var p = Math.min((ts - start) / 1000, 1);
      el.textContent = Math.round(target * p);
      if (p < 1) { requestAnimationFrame(tick); }
    }
    requestAnimationFrame(tick);
  });

  // Mobile menu
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  if (header && toggle) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      var use = toggle.querySelector("use");
      if (use) { use.setAttribute("href", open ? "#i-close" : "#i-menu"); }
    });
  }

  // Help assistant
  var panel = document.getElementById("assistant");
  var fab = document.getElementById("assistant-fab");
  var log = document.getElementById("assistant-log");
  var chips = document.getElementById("assistant-chips");
  var form = document.getElementById("assistant-form");
  var input = document.getElementById("assistant-input");
  if (!panel || !log || !chips || !form || !input) { return; }
  var greeted = false;

  var KB = [
    { words: ["hello", "hi", "hey"], text: "Hi. Ask me about reporting a problem, tracking a complaint, your token or privacy." },
    { words: ["report", "submit", "raise", "file", "new complaint"], text: "Click Report a problem, enter your roll number, then type the 6-digit code we email you. After that you can describe the problem and submit it.", link: ["/login/", "Report a problem"] },
    { words: ["token", "lost", "forgot", "forgotten", "receipt"], text: "The token cannot be recovered, because only a scrambled copy is stored. If you downloaded your receipt, use the ID and token inside it. If not, you can submit the complaint again." },
    { words: ["anonymous", "anonymity", "privacy", "identity", "private", "safe"], text: "Your complaint is saved without your roll number or user ID. Your roll number is only used to send the verification code. Dates are stored without the time of day." },
    { words: ["track", "status", "progress"], text: "Open Track a complaint and enter the complaint ID and token from your receipt. You do not need to log in.", link: ["/track/", "Track a complaint"] },
    { words: ["otp", "code", "email", "mail", "spam", "verify"], text: "Check your Spam folder and wait a minute. The code works for 5 minutes. Make sure you typed your roll number correctly, or start again from the login page.", link: ["/login/", "Start again"] },
    { words: ["rejected", "reject", "reason"], text: "A complaint can be rejected with a reason. The reason appears as a note on the Track page." },
    { words: ["who", "handles", "hod", "director", "administration"], text: "The administration reviews each complaint and forwards it to the right head of department or the Director." },
    { words: ["contact", "human", "person", "support"], text: "You can reach the team from the Contact page. The Help page has a step-by-step guide.", link: ["/contact/", "Contact us"] },
    { words: ["thanks", "thank"], text: "You are welcome. Ask me anything else about reporting or tracking." }
  ];

  function answer(question) {
    var q = question.toLowerCase();
    var tokens = q.match(/[a-z0-9]+/g) || [];
    var best = null;
    var bestScore = 0;
    KB.forEach(function (item) {
      var score = 0;
      item.words.forEach(function (w) {
        var hit = w.indexOf(" ") !== -1 ? q.indexOf(w) !== -1 : tokens.indexOf(w) !== -1;
        if (hit) { score += 1; }
      });
      if (score > bestScore) { best = item; bestScore = score; }
    });
    return best || { text: "I do not have an answer for that yet. Try the Help page, or contact the team.", link: ["/help/", "Open Help"] };
  }

  function add(text, who, link) {
    var boxEl = document.createElement("div");
    boxEl.className = "msg " + who;
    var p = document.createElement("p");
    p.textContent = text;
    boxEl.appendChild(p);
    if (link) {
      var a = document.createElement("a");
      a.href = link[0];
      a.textContent = link[1];
      boxEl.appendChild(a);
    }
    log.appendChild(boxEl);
    log.scrollTop = log.scrollHeight;
  }

  function ask(question) {
    var text = question.trim();
    if (!text) { return; }
    add(text, "user");
    var res = answer(text);
    setTimeout(function () { add(res.text, "bot", res.link); }, 250);
  }

  ["How do I report a problem?", "I lost my token", "Is it really anonymous?", "Track my complaint"].forEach(function (label) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", function () { ask(label); });
    chips.appendChild(b);
  });

  function openPanel() {
    panel.hidden = false;
    if (fab) { fab.hidden = true; }
    if (!greeted) {
      add("Hi. I am a simple help bot, not a person. I can answer questions about reporting, tracking, tokens and privacy.", "bot");
      greeted = true;
    }
    if (header) { header.classList.remove("open"); }
    input.focus();
  }
  function closePanel() {
    panel.hidden = true;
    if (fab) { fab.hidden = false; }
  }

  document.querySelectorAll("[data-assistant-open]").forEach(function (b) { b.addEventListener("click", openPanel); });
  document.querySelectorAll("[data-assistant-close]").forEach(function (b) { b.addEventListener("click", closePanel); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { closePanel(); } });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    ask(input.value);
    input.value = "";
  });
});
