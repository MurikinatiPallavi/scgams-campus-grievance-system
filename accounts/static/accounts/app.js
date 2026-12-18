document.addEventListener("DOMContentLoaded", function () {
  var saved = false;

  // Stop double submissions (this would create duplicate complaints)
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
  if (document.querySelector(".receipt")) {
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
});

// Count-up for the home page numbers
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    if (reduce || target === 0) { el.textContent = target; return; }
    var start = null;
    function tick(ts) {
      if (start === null) { start = ts; }
      var p = Math.min((ts - start) / 1000, 1);
      el.textContent = Math.round(target * p);
      if (p < 1) { requestAnimationFrame(tick); }
    }
    requestAnimationFrame(tick);
  });
})();
