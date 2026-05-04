/* ============================================================
   대왕의 꿈 — 리더 앱 로직
============================================================ */

(function () {
  const STORAGE_KEY = "daewang_dream_last_ep";

  // ===== Elements =====
  const $list      = document.getElementById("episodeList");
  const $article   = document.getElementById("article");
  const $prev      = document.getElementById("prevBtn");
  const $next      = document.getElementById("nextBtn");
  const $page      = document.getElementById("pageIndicator");
  const $progress  = document.getElementById("progressBar");
  const $sidebar   = document.getElementById("sidebar");
  const $overlay   = document.getElementById("overlay");
  const $menuBtn   = document.getElementById("menuBtn");
  const $closeBtn  = document.getElementById("closeBtn");
  const $reader    = document.getElementById("reader");

  let currentIdx = 0;

  // ===== Init =====
  function init() {
    renderEpisodeList();

    // 마지막 읽은 회차 복원
    const saved = parseInt(localStorage.getItem(STORAGE_KEY), 10);
    if (!isNaN(saved) && saved >= 0 && saved < EPISODES.length) {
      currentIdx = saved;
    }
    renderEpisode(currentIdx);

    // 이벤트 바인딩
    $prev.addEventListener("click", () => goTo(currentIdx - 1));
    $next.addEventListener("click", () => goTo(currentIdx + 1));
    $menuBtn.addEventListener("click", openSidebar);
    $closeBtn.addEventListener("click", closeSidebar);
    $overlay.addEventListener("click", closeSidebar);

    // 키보드 단축키
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") goTo(currentIdx - 1);
      if (e.key === "ArrowRight") goTo(currentIdx + 1);
      if (e.key === "Escape") closeSidebar();
    });

    // 스크롤 진행도
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  // ===== Episode list (sidebar) =====
  function renderEpisodeList() {
    $list.innerHTML = "";
    EPISODES.forEach((ep, i) => {
      const li = document.createElement("li");
      li.dataset.idx = i;
      const epNum = document.createElement("span");
      epNum.className = "ep-num";
      epNum.textContent = `第${toHan(ep.num)}話`;
      const epTitle = document.createElement("span");
      epTitle.className = "ep-title";
      epTitle.textContent = ep.title + (ep.placeholder ? "  (예정)" : "");
      li.appendChild(epNum);
      li.appendChild(epTitle);
      if (ep.placeholder) li.classList.add("locked");
      li.addEventListener("click", () => {
        goTo(i);
        closeSidebar();
      });
      $list.appendChild(li);
    });
  }

  // ===== Render single episode =====
  function renderEpisode(idx) {
    const ep = EPISODES[idx];
    if (!ep) return;
    currentIdx = idx;

    const html = `
      <header class="ep-header">
        <div class="ep-marker">第 ${toHan(ep.num)} 話</div>
        <h1 class="ep-title-main">${escapeHtml(ep.title)}</h1>
        <div class="ep-title-sub">${ep.subtitle ? escapeHtml(ep.subtitle) : ""}</div>
        ${ep.era ? `<div class="ep-title-sub" style="margin-top:4px;opacity:.6;">${escapeHtml(ep.era)}</div>` : ""}
      </header>
      ${ep.body || ""}
      ${ep.closingStamp || ep.closingNote ? `
        <footer class="ep-footer">
          ${ep.closingNote ? `<p>${escapeHtml(ep.closingNote)}</p>` : ""}
          ${ep.closingStamp ? `<div class="stamp">${escapeHtml(ep.closingStamp)}</div>` : ""}
        </footer>` : ""}
    `;

    $article.innerHTML = html;

    // 활성 회차 표시
    [...$list.children].forEach((li, i) => {
      li.classList.toggle("active", i === idx);
    });

    // 네비 상태
    $prev.disabled = idx === 0;
    $next.disabled = idx === EPISODES.length - 1;
    $page.textContent = `${idx + 1} / ${EPISODES.length}`;

    // 저장
    localStorage.setItem(STORAGE_KEY, String(idx));

    // 스크롤 맨 위로
    window.scrollTo({ top: 0, behavior: "instant" });
    updateProgress();
  }

  function goTo(idx) {
    if (idx < 0 || idx >= EPISODES.length) return;
    renderEpisode(idx);
  }

  // ===== Sidebar =====
  function openSidebar() {
    $sidebar.classList.add("open");
    $overlay.classList.add("show");
  }
  function closeSidebar() {
    $sidebar.classList.remove("open");
    $overlay.classList.remove("show");
  }

  // ===== Reading progress =====
  function updateProgress() {
    const h = document.documentElement;
    const max = (h.scrollHeight - h.clientHeight) || 1;
    const pct = Math.min(100, Math.max(0, (h.scrollTop / max) * 100));
    $progress.style.width = pct + "%";
  }

  // ===== Helpers =====
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // 숫자 → 한자 (1 ~ 99)
  function toHan(n) {
    const ones = ["零","一","二","三","四","五","六","七","八","九"];
    if (n < 10) return ones[n];
    if (n < 20) return n === 10 ? "十" : "十" + ones[n - 10];
    const tens = Math.floor(n / 10), rem = n % 10;
    return ones[tens] + "十" + (rem ? ones[rem] : "");
  }

  // ===== Go =====
  document.addEventListener("DOMContentLoaded", init);
})();
