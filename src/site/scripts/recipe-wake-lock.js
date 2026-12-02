(function () {
  "use strict";
  // A single outstanding request; never reacquire in a hidden or unloaded page.
  function createCookingMode({ request, visible, render }) {
    let wanted = false, lock = null, pending = null, suspended = false, failure = "";
    function show() {
      const active = Boolean(lock && !lock.released);
      render({ wanted, active, pending: Boolean(pending), visible: visible() && !suspended, failure });
    }
    function release() {
      const previous = lock;
      lock = null;
      if (previous && !previous.released) {
        try { Promise.resolve(previous.release()).catch(() => {}); } catch {}
      }
    }
    async function acquire() {
      if (!wanted || suspended || !visible() || pending || (lock && !lock.released)) { show(); return; }
      failure = "";
      // Use a promise to handle both synchronous errors and async rejection.
      pending = Promise.resolve().then(() => request("screen"));
      show();
      try {
        const next = await pending;
        if (!wanted || suspended || !visible()) {
          if (!next.released) await next.release().catch(() => {});
        } else if (!next.released) {
          lock = next;
          next.addEventListener("release", () => {
            if (lock !== next) return;
            lock = null;
            if (wanted && visible() && !suspended) failure = "System zwolnił blokadę ekranu. Wyłącz i włącz tryb, aby spróbować ponownie.";
            show();
          }, { once: true });
        } else if (wanted && visible() && !suspended) {
          failure = "System zwolnił blokadę ekranu. Wyłącz i włącz tryb, aby spróbować ponownie.";
        }
      } catch {
        if (wanted && visible() && !suspended) failure = "Nie udało się utrzymać ekranu. Sprawdź ustawienia oszczędzania baterii lub przeglądarkę i spróbuj ponownie.";
      } finally {
        pending = null;
        show();
      }
    }
    function setWanted(value) {
      wanted = Boolean(value);
      failure = "";
      if (!wanted) { release(); show(); return Promise.resolve(); }
      return acquire();
    }
    function onVisibility() {
      if (!visible()) { release(); show(); return Promise.resolve(); }
      return acquire();
    }
    function onPageHide() {
      suspended = true;
      wanted = false;
      failure = "";
      release();
      show();
    }
    function onPageShow() { suspended = false; show(); }
    show();
    return {setWanted,onVisibility,onPageHide,onPageShow,isWanted:()=>wanted};
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { createCookingMode };
  if (typeof document === "undefined") return;
  const panel = document.getElementById("recipe-cooking");
  if (!panel) return;
  const button = document.getElementById("recipe-wake-toggle");
  const status = document.getElementById("recipe-wake-status");
  panel.hidden = false;
  if (!window.isSecureContext || typeof navigator.wakeLock?.request !== "function") {
    status.textContent = "Ta przeglądarka nie obsługuje trybu gotowania. Możesz wydłużyć czas wygaszania w ustawieniach telefonu.";
    return;
  }
  const controller = createCookingMode({
    request: type => navigator.wakeLock.request(type),
    visible: () => document.visibilityState === "visible",
    render: ({wanted,active,pending,visible,failure}) => {
      button.setAttribute("aria-checked", String(wanted));
      button.dataset.active = String(active);
      panel.dataset.active = String(active);
      status.textContent = !wanted ? "Tryb wyłączony." : active ? "Ekran pozostanie włączony, dopóki system na to pozwala." : failure || (!visible ? "Tryb wstrzymany. Wróć do przepisu, aby go wznowić." : pending ? "Włączanie trybu gotowania…" : "Blokada nieaktywna. Wyłącz i włącz tryb, aby spróbować ponownie.");
    }
  });
  button.disabled = false;
  button.addEventListener("click", () => controller.setWanted(!controller.isWanted()));
  document.addEventListener("visibilitychange", () => controller.onVisibility());
  window.addEventListener("pagehide", () => controller.onPageHide());
  window.addEventListener("pageshow", () => controller.onPageShow());
})();
