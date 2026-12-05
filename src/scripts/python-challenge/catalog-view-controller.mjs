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
  const pagination = root.querySelector("[data-challenge-pagination]");
  const previousButton = root.querySelector("[data-challenge-pagination-previous]");
  const nextButton = root.querySelector("[data-challenge-pagination-next]");
  const pageLabel = root.querySelector("[data-challenge-page-label]");
  const pageSummary = root.querySelector("[data-challenge-page-summary]");

  if (!unfinishedGroup || !completedGroup || !unfinishedItems || !completedItems
    || !pagination || !previousButton || !nextButton || !pageLabel || !pageSummary) {
    return null;
  }

  let currentPage = 1;

  function render() {
    const unfinished = allCards.filter((card) => getCardProgressState(card) !== "completed");
    const completed = allCards.filter((card) => getCardProgressState(card) === "completed");
    const orderedCards = [...unfinished, ...completed];
    const totalItems = orderedCards.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    currentPage = Math.min(Math.max(currentPage, 1), totalPages);

    const startIndex = (currentPage - 1) * pageSize;
    const visibleCards = orderedCards.slice(startIndex, startIndex + pageSize);
    const visibleUnfinished = visibleCards.filter((card) => getCardProgressState(card) !== "completed");
    const visibleCompleted = visibleCards.filter((card) => getCardProgressState(card) === "completed");

    unfinishedItems.replaceChildren(...visibleUnfinished);
    completedItems.replaceChildren(...visibleCompleted);
    unfinishedGroup.hidden = visibleUnfinished.length === 0;
    completedGroup.hidden = visibleCompleted.length === 0;
    pagination.hidden = totalItems <= pageSize;
    previousButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages;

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
      currentPage,
      totalPages,
      totalItems,
      visibleUnfinished: visibleUnfinished.length,
      visibleCompleted: visibleCompleted.length,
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

  previousButton.addEventListener("click", onPrevious);
  nextButton.addEventListener("click", onNext);
  render();

  return Object.freeze({
    refresh: render,
    goToPage(page) {
      if (!Number.isSafeInteger(page)) return render();
      currentPage = page;
      return render();
    },
    dispose() {
      previousButton.removeEventListener?.("click", onPrevious);
      nextButton.removeEventListener?.("click", onNext);
    },
  });
}
