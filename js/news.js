(() => {
  const root = document.querySelector(".news-page");
  if (!root) return;
  const filters = root.querySelector(".news-filters");
  const buttons = [...root.querySelectorAll("[data-news-filter]")];
  const cards = [...root.querySelectorAll(".news-story[data-news-status]")];
  const count = root.querySelector("#news-count strong");
  const empty = root.querySelector("#news-empty");
  if (!filters || !buttons.length || !count || !empty) return;
  function select(status) {
    let visible = 0;
    cards.forEach(card => {
      const show = status === "all" || card.dataset.newsStatus === status;
      card.hidden = !show;
      if (show) visible++;
    });
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.newsFilter === status)));
    count.textContent = String(visible);
    empty.hidden = visible !== 0;
    empty.querySelector("p").textContent = status === "active" ? "현재 진행 중인 이벤트가 없습니다." :
      status === "ended" ? "등록된 종료 이벤트가 없습니다." : "등록된 소식이 없습니다.";
  }
  buttons.forEach(button => button.addEventListener("click", () => select(button.dataset.newsFilter)));
  select("all");
  filters.hidden = false;
})();
