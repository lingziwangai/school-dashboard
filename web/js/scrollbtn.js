// 上下滚动按钮：给能滚的区域挂一对小箭头。
// 按钮挂在 body 上、用 fixed 定位跟着容器走，
// 这样不用改每个容器的 HTML 结构，后面动态生成的区域也能用。

const ARROW = (up) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="${up ? "M6 14.5l6-6 6 6" : "M6 9.5l6 6 6-6"}"></path>
  </svg>`;

/**
 * 给一个能滚的容器挂上下滚动按钮。
 * @param {Element} container 滚动的容器
 * @param {object} opts  { window: true } 表示滚的是整个页面
 */
export function attachScrollButtons(container, opts = {}) {
  if (!container) return null;

  // 同一个容器重复挂的时候，先把旧的收掉
  if (container._scrollBtns) {
    container._scrollBtns.destroy();
    container._scrollBtns = null;
  }

  const isWindow = !!opts.window;
  const scroller = isWindow
    ? (document.scrollingElement || document.documentElement)
    : container;

  const wrap = document.createElement("div");
  wrap.className = "scroll-btns";
  const up = document.createElement("button");
  up.className = "scroll-btn scroll-up";
  up.innerHTML = ARROW(true);
  const down = document.createElement("button");
  down.className = "scroll-btn scroll-down";
  down.innerHTML = ARROW(false);
  wrap.append(up, down);
  document.body.appendChild(wrap);

  function update() {
    const top = scroller.scrollTop;
    const canUp = top > 4;
    const canDown = top + scroller.clientHeight < scroller.scrollHeight - 4;
    up.classList.toggle("off", !canUp);
    down.classList.toggle("off", !canDown);
    wrap.classList.toggle("off", !canUp && !canDown);
  }

  function place() {
    if (isWindow) {
      wrap.style.top = "50%";
      wrap.style.right = "12px";
      return;
    }
    const r = container.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > window.innerHeight) {
      wrap.classList.add("gone");
      return;
    }
    wrap.classList.remove("gone");
    wrap.style.top = `${Math.round(r.top + r.height / 2)}px`;
    wrap.style.right = `${Math.round(window.innerWidth - r.right + 8)}px`;
  }

  function nudge(dir) {
    const step = Math.max(120, Math.round(scroller.clientHeight * 0.7));
    scroller.scrollBy({ top: step * dir, behavior: "smooth" });
  }

  up.addEventListener("click", () => nudge(-1));
  down.addEventListener("click", () => nudge(1));

  let ticking = false;
  function refresh() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
      place();
    });
  }

  const ro = window.ResizeObserver ? new ResizeObserver(refresh) : null;
  scroller.addEventListener("scroll", refresh, { passive: true });
  window.addEventListener("scroll", refresh, { passive: true });
  window.addEventListener("resize", refresh);
  if (ro) ro.observe(container);

  refresh();

  const handle = {
    destroy() {
      scroller.removeEventListener("scroll", refresh);
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("resize", refresh);
      if (ro) ro.disconnect();
      wrap.remove();
      if (container._scrollBtns === handle) container._scrollBtns = null;
    },
  };
  container._scrollBtns = handle;
  return handle;
}
