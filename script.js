const $ = (sel) => document.querySelector(sel);

function setToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(setToast._t);
  setToast._t = window.setTimeout(() => {
    toast.classList.remove("show");
    toast.textContent = "";
  }, 1800);
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function sanitizeForVCard(value) {
  return String(value)
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function downloadVCard() {
  const fullName = "최지빈";
  const org = "국립공주대학교";
  const title = "지리학과";
  const email = "wlqls2907@naver.com";
  const phone = "+82-10-9908-2907";
  const note = $("#tagline")?.getAttribute("data-text") || $("#tagline")?.textContent || "";

  const vcf = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${sanitizeForVCard(fullName)};;;;`,
    `FN:${sanitizeForVCard(fullName)}`,
    `ORG:${sanitizeForVCard(org)}`,
    `TITLE:${sanitizeForVCard(title)}`,
    `TEL;TYPE=CELL:${sanitizeForVCard(phone)}`,
    `EMAIL;TYPE=INTERNET:${sanitizeForVCard(email)}`,
    note ? `NOTE:${sanitizeForVCard(note)}` : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\r\n");

  const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "choi-jibin.vcf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  setToast("vCard 파일을 다운로드했어요.");
}

function getPreferredTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function applyTheme(theme) {
  if (theme === "light") document.documentElement.setAttribute("data-theme", "light");
  else document.documentElement.removeAttribute("data-theme");
  localStorage.setItem("theme", theme);
  const btn = $("#toggleThemeBtn");
  if (btn) btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  applyTheme(current === "light" ? "dark" : "light");
  setToast("테마를 전환했어요.");
}

function init() {
  $("#year").textContent = String(new Date().getFullYear());
  applyTheme(getPreferredTheme());

  document.addEventListener("click", async (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    const copy = target.getAttribute("data-copy");
    if (copy) {
      const ok = await copyToClipboard(copy);
      setToast(ok ? "복사했어요." : "복사에 실패했어요.");
      return;
    }
  });

  $("#saveVCardBtn")?.addEventListener("click", downloadVCard);
  $("#toggleThemeBtn")?.addEventListener("click", toggleTheme);
}

document.addEventListener("DOMContentLoaded", init);

