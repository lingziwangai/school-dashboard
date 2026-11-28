// 屏幕尺寸预设：手机 / 十寸 / 电脑。
// 选好的档位记在浏览器本地，下次打开还是这个。
// 具体怎么变，看 css/base.css 里的 --ui-* 变量。
import { t } from "./i18n.js";

const LS_KEY = "rb_screen";
export const PRESETS = ["phone", "tablet", "desktop"];

const buttons = [];

/** 没手动选过的时候，按窗口大小自己挑一档。 */
function autoScreen() {
  const w = window.innerWidth;
  if (w < 760) return "phone";
  if (w < 1400) return "tablet";
  return "desktop";
}

export function getScreen() {
  const saved = localStorage.getItem(LS_KEY);
  if (PRESETS.includes(saved)) return saved;
  return autoScreen();
}

export function applyScreen(preset) {
  document.documentElement.dataset.screen = PRESETS.includes(preset) ? preset : "tablet";
}

export function setScreen(preset) {
  if (!PRESETS.includes(preset)) return;
  localStorage.setItem(LS_KEY, preset);
  applyScreen(preset);
  refreshScreenButtons();
}

/** 按钮上的提示文字（换语言之后要再调一次）。 */
export function refreshScreenButtons() {
  const cur = getScreen();
  const title = t("screen_pick");
  for (const btn of buttons) {
    btn.title = `${title}（${t("screen_" + cur)}）`;
    btn.setAttribute("aria-label", btn.title);
  }
}

const ICONS = {
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
           <rect x="7" y="2.5" width="10" height="19" rx="2.5"></rect>
           <path d="M10.5 5.5h3"></path>
         </svg>`,
  tablet: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3.5" y="4" width="17" height="12.5" rx="2"></rect>
            <path d="M10 20.5h4"></path>
         </svg>`,
  desktop: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2.5" y="4" width="19" height="12" rx="2"></rect>
              <path d="M8.5 20h7M12 16v4"></path>
           </svg>`,
};

/**
 * 绑定一个「屏幕尺寸」切换按钮：点一下弹出三档让你选。
 * 菜单是动态生成的，两个页面共用同一份代码。
 */
export function bindScreenButton(btn) {
  if (!btn) return;
  buttons.push(btn);

  const menu = document.createElement("div");
  menu.className = "screen-menu hidden";
  for (const p of PRESETS) {
    const item = document.createElement("button");
    item.className = "screen-item";
    item.dataset.screen = p;
    item.innerHTML = `<span class="screen-ico">${ICONS[p]}</span><span class="screen-name"></span>`;
    item.addEventListener("click", () => {
      setScreen(p);
      closeMenu();
    });
    menu.appendChild(item);
  }
  document.body.appendChild(menu);

  function closeMenu() {
    menu.classList.add("hidden");
    btn.classList.remove("active");
  }

  function openMenu() {
    const r = btn.getBoundingClientRect();
    menu.classList.remove("hidden");
    menu.style.top = `${r.bottom + 8}px`;
    menu.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
    paintMenu();
  }

  function paintMenu() {
    const cur = getScreen();
    for (const item of menu.querySelectorAll(".screen-item")) {
      const p = item.dataset.screen;
      item.classList.toggle("active", p === cur);
      item.querySelector(".screen-name").textContent = t("screen_" + p);
    }
    btn.innerHTML = ICONS[getScreen()];
  }

  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    if (menu.classList.contains("hidden")) openMenu();
    else closeMenu();
  });
  document.addEventListener("click", (ev) => {
    if (!menu.classList.contains("hidden") && !menu.contains(ev.target)) closeMenu();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closeMenu();
  });

  paintMenu();
  refreshScreenButtons();
}
