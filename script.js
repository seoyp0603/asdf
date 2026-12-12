const TEST_NOW = null; // 예: "2026-12-12T10:20:00+09:00". null이면 실제 현재 시각을 사용합니다.

const themeKey = "maso-festival-theme";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const themeToggle = document.querySelector(".theme-toggle");
let preferredTheme = null;

try {
  const savedTheme = window.localStorage.getItem(themeKey);
  if (savedTheme === "light" || savedTheme === "dark") preferredTheme = savedTheme;
} catch (error) {
  if (!(error instanceof DOMException)) throw error;
  console.warn("화면 모드 설정을 읽을 수 없어 기기 설정을 사용합니다.", error);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  const nextMode = isDark ? "라이트 모드" : "다크 모드";
  document.documentElement.dataset.theme = theme;
  themeToggle.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
  themeToggle.querySelector(".theme-toggle-label").textContent = nextMode;
  themeToggle.setAttribute("aria-label", `${nextMode}로 전환`);
  themeToggle.title = `${nextMode}로 전환`;
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#262e27" : "#fffaf0";
}

applyTheme(preferredTheme ?? (systemTheme.matches ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  preferredTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(preferredTheme);
  try {
    window.localStorage.setItem(themeKey, preferredTheme);
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
    console.warn("화면 모드 설정을 저장할 수 없습니다. 이번 방문에만 적용됩니다.", error);
  }
});

systemTheme.addEventListener("change", (event) => {
  if (preferredTheme === null) applyTheme(event.matches ? "dark" : "light");
});

const festivalStart = new Date("2026-12-12T10:00:00+09:00").getTime();
const festivalEnd = new Date("2026-12-12T15:00:00+09:00").getTime();
const schedule = [
  { start: "10:00", end: "10:20", title: "개회(학생자치회 진행)", place: "체육관 2층 대강당(마소홀)" },
  { start: "10:20", end: "12:20", title: "1차 부스 운영", place: "4개 부스" },
  { start: "12:20", end: "13:10", title: "점심(급식)", place: "급식실" },
  { start: "13:10", end: "14:40", title: "2차 부스 운영", place: "4개 부스" },
  { start: "14:40", end: "15:00", title: "폐회·정리, 만족도 설문", place: "각 부스·교실" },
].map((event) => ({
  ...event,
  start: new Date(`2026-12-12T${event.start}:00+09:00`).getTime(),
  end: new Date(`2026-12-12T${event.end}:00+09:00`).getTime(),
}));

const status = document.querySelector("#festival-status");
const countdown = document.querySelector("#countdown");
const liveBanner = document.querySelector("#live-banner");
const liveEvent = document.querySelector("#live-event");
const timeFields = ["days", "hours", "minutes", "seconds"].map((id) => document.getElementById(id));

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function updateFestival() {
  const now = TEST_NOW === null ? Date.now() : new Date(TEST_NOW).getTime();
  if (!Number.isFinite(now)) {
    setText(status, "테스트 시각을 확인해 주세요. 예: 2026-12-12T10:20:00+09:00");
    countdown.hidden = true;
    liveBanner.hidden = true;
    return;
  }

  const beforeStart = now < festivalStart;
  countdown.hidden = !beforeStart;
  setText(status, beforeStart ? "축제 시작까지" : now < festivalEnd ? "축제 진행 중" : "축제가 종료되었습니다");

  if (beforeStart) {
    const remaining = Math.ceil((festivalStart - now) / 1000);
    const values = [
      Math.floor(remaining / 86400),
      Math.floor((remaining % 86400) / 3600),
      Math.floor((remaining % 3600) / 60),
      remaining % 60,
    ];
    values.forEach((value, index) => setText(timeFields[index], String(value).padStart(2, "0")));
  }

  const currentEvent = schedule.find((event) => now >= event.start && now < event.end);
  liveBanner.hidden = !currentEvent;
  if (currentEvent) {
    setText(liveEvent, `지금 진행 중: ${currentEvent.title} (${currentEvent.place})`);
  }
}

const menuToggle = document.querySelector(".menu-toggle");
const menuToggleLabel = document.querySelector(".menu-toggle-label");
const navMenu = document.querySelector("#nav-menu");
const noticeDialog = document.querySelector(".notice-dialog");

function closeMenu() {
  navMenu.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggleLabel.textContent = "메뉴 열기";
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  navMenu.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggleLabel.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
});

document.querySelectorAll("[data-coming-soon]").forEach((button) => {
  button.addEventListener("click", () => {
    noticeDialog.showModal();
  });
});

document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    closeMenu();
    if (link.getAttribute("href") === "#home") {
      document.querySelector("#home").focus({ preventScroll: true });
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true" && !noticeDialog?.open) {
    closeMenu();
    menuToggle.focus();
  }
});

window.matchMedia("(min-width: 760px)").addEventListener("change", closeMenu);
if (status) {
  updateFestival();
  setInterval(updateFestival, 1000);
}
