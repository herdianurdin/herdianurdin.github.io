const DEFAULT_PAGE_SIZE = 9;

function interpolate(template, values) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll("{" + key + "}", String(value)),
    template,
  );
}

function getCardProgressState(card) {
  return card.querySelector("[data-card-progress]")?.dataset.state === "completed"
    ? "completed"
    : "unfinished";
}

export function createPythonChallengeCatalogViewController({
  root,
  cards = root?.querySelectorAll?.("[data-challenge-card]"),
  pageSize = DEFAULT_PAGE_SIZE,
} = {}) {
  if (!root || !cards || !Number.isSafeInteger(pageSize) || pageSize < 1) return null;

  const allCards = [...cards];
  const unfinishedGroup = root.querySelector('[data-challenge-group="unfinished"]');
  const completedGroup = root.querySelector('[data-challenge-group="completed"]');
  const unfinishedItems = root.querySelector('[data-challenge-group-items="unfinished"]');
  const completedItems = root.querySelector('[data-challenge-group-items="completed"]');
  const filters = [...(root.querySelectorAll?.("[data-challenge-filter]") ?? [])];
  const unfinishedCount = root.querySelector('[data-challenge-filter-count="unfinished"]');
  const completedCount = root.querySelector('[data-challenge-filter-count="completed"]');
  const unfinishedEmpty = root.querySelector("[data-challenge-empty=unfinished]");
  const completedEmpty = root.querySelector("[data-challenge-empty=completed]");
  const pagination = root.querySelector("[data-challenge-pagination]");
  const previousButton = root.querySelector("[data-challenge-pagination-previous]");
  const nextButton = root.querySelector("[data-challenge-pagination-next]");
  const pageLabel = root.querySelector("[data-challenge-page-label]");
  const pageSummary = root.querySelector("[data-challenge-page-summary]");

  if (!unfinishedGroup || !completedGroup || !unfinishedItems || !completedItems
    || !pagination || !previousButton || !nextButton || !pageLabel || !pageSummary
    || filters.length !== 2) {
    return null;
  }

  let currentPage = 1;
  let activeFilter = "unfinished";

  function render() {
    const unfinished = allCards.filter((card) => getCardProgressState(card) !== "completed");
    const completed = allCards.filter((card) => getCardProgressState(card) === "completed");
    const activeCards = activeFilter === "completed" ? completed : unfinished;
    const totalItems = activeCards.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    currentPage = Math.min(Math.max(currentPage, 1), totalPages);

    const startIndex = (currentPage - 1) * pageSize;
    const visibleCards = activeCards.slice(startIndex, startIndex + pageSize);
    const activeIsCompleted = activeFilter === "completed";

    unfinishedItems.replaceChildren(...(activeIsCompleted ? [] : visibleCards));
    completedItems.replaceChildren(...(activeIsCompleted ? visibleCards : []));
    unfinishedGroup.hidden = activeIsCompleted;
    completedGroup.hidden = !activeIsCompleted;
    if (unfinishedEmpty) unfinishedEmpty.hidden = activeIsCompleted || unfinished.length > 0;
    if (completedEmpty) completedEmpty.hidden = !activeIsCompleted || completed.length > 0;
    pagination.hidden = totalItems <= pageSize;
    previousButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages;

    if (unfinishedCount) unfinishedCount.textContent = String(unfinished.length);
    if (completedCount) completedCount.textContent = String(completed.length);
    for (const button of filters) {
      const selected = button.dataset.challengeFilter === activeFilter;
      button.setAttribute("aria-pressed", String(selected));
      button.dataset.selected = String(selected);
    }

    pageLabel.textContent = interpolate(
      root.dataset.challengePageLabel || "Page {current} of {total}",
      { current: currentPage, total: totalPages },
    );
    pageSummary.textContent = interpolate(
      root.dataset.challengePageSummary || "Showing {start}–{end} of {total} challenges",
      {
        start: totalItems === 0 ? 0 : startIndex + 1,
        end: Math.min(startIndex + pageSize, totalItems),
        total: totalItems,
      },
    );

    return {
      activeFilter,
      currentPage,
      totalPages,
      totalItems,
      unfinishedCount: unfinished.length,
      completedCount: completed.length,
      visibleCards: visibleCards.length,
    };
  }

  const onPrevious = () => {
    currentPage -= 1;
    render();
  };
  const onNext = () => {
    currentPage += 1;
    render();
  };
  const onFilter = (event) => {
    const nextFilter = event.currentTarget?.dataset.challengeFilter;
    if (nextFilter !== "unfinished" && nextFilter !== "completed") return;
    activeFilter = nextFilter;
    currentPage = 1;
    render();
  };

  previousButton.addEventListener("click", onPrevious);
  nextButton.addEventListener("click", onNext);
  for (const button of filters) button.addEventListener("click", onFilter);
  render();

  return Object.freeze({
    refresh: render,
    getFilter: () => activeFilter,
    goToPage(page) {
      if (!Number.isSafeInteger(page)) return render();
      currentPage = page;
      return render();
    },
    setFilter(filter) {
      if (filter !== "unfinished" && filter !== "completed") return render();
      activeFilter = filter;
      currentPage = 1;
      return render();
    },
    dispose() {
      previousButton.removeEventListener?.("click", onPrevious);
      nextButton.removeEventListener?.("click", onNext);
      for (const button of filters) button.removeEventListener?.("click", onFilter);
    },
  });
}
