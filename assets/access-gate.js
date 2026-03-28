(function () {
  const STORAGE_KEY = "brawl_stars_playroom_access_ok";
  const PASSWORD = "Daniel1982";

  function hasAccess() {
    return window.localStorage.getItem(STORAGE_KEY) === "yes";
  }

  function grantAccess(gate) {
    window.localStorage.setItem(STORAGE_KEY, "yes");
    document.body.classList.remove("access-gate-open");
    gate.classList.add("hidden");
  }

  function buildGate() {
    const gate = document.createElement("div");
    gate.className = "access-gate";
    gate.innerHTML = `
      <div class="access-gate-card" role="dialog" aria-modal="true" aria-labelledby="access-gate-title">
        <div class="access-gate-badge" aria-hidden="true">☁</div>
        <h1 class="access-gate-title" id="access-gate-title">כניסה לזירה של דניאל</h1>
        <p class="access-gate-copy">הזירה פתוחה רק למי שיש קוד גישה. מקלידים סיסמה ונכנסים למשחק.</p>
        <form class="access-gate-form">
          <input class="access-gate-input" type="password" inputmode="text" autocomplete="current-password" placeholder="סיסמה" aria-label="סיסמה" />
          <button class="access-gate-button" type="submit">כניסה</button>
          <p class="access-gate-error" aria-live="polite"></p>
        </form>
      </div>
    `;

    const form = gate.querySelector("form");
    const input = gate.querySelector("input");
    const error = gate.querySelector(".access-gate-error");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (input.value === PASSWORD) {
        grantAccess(gate);
        return;
      }
      error.textContent = "זו לא הסיסמה הנכונה. נסו שוב.";
      input.value = "";
      input.focus();
    });

    document.body.classList.add("access-gate-open");
    document.body.appendChild(gate);
    window.setTimeout(() => input.focus(), 60);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      if (!hasAccess()) buildGate();
    });
  } else if (!hasAccess()) {
    buildGate();
  }
})();
