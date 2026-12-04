interface YoutubeRuntime {
  thumbnailBaseUrl: string;
  thumbnailFile: string;
  playerBaseUrl: string;
  autoplayQuery: string;
  youtubePlayAriaLabel: string;
  youtubeThumbnailAlt: string;
  youtubePlayLabel: string;
  youtubePlayerTitle: string;
}

interface GiscusRuntime {
  giscusLang: string;
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
  loadingText: string;
  retryText: string;
  scriptUrl: string;
}

function readRuntimeData<T>(element: HTMLElement | null, key: string): T | null {
  const rawValue = element?.dataset[key];
  if (!rawValue) return null;

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return null;
  }
}

function initializeReadingProgress() {
  const progressBar = document.getElementById("reading-progress");
  if (!progressBar) return;

  let updatePending = false;
  const updateProgress = () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0
      ? Math.min(Math.max((scrollTop / scrollableHeight) * 100, 0), 100)
      : 0;

    progressBar.style.width = `${progress}%`;
    progressBar.setAttribute("aria-valuenow", String(Math.round(progress)));
    updatePending = false;
  };

  const scheduleUpdate = () => {
    if (updatePending) return;
    updatePending = true;
    window.requestAnimationFrame(updateProgress);
  };

  updateProgress();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
}

function initializeYoutubeEmbeds(runtime: YoutubeRuntime | null) {
  if (!runtime) return;

  const placeholders = document.querySelectorAll<HTMLElement>(".youtube-defer");
  placeholders.forEach((container) => {
    const videoId = container.getAttribute("data-video") ?? "";

    // A YouTube video ID is exactly 11 URL-safe characters.
    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      container.remove();
      return;
    }

    container.className =
      "youtube-defer relative w-full aspect-video cursor-pointer border-4 border-white shadow-neo-cyan-8 my-10 group overflow-hidden bg-surface-card";
    container.setAttribute("role", "button");
    container.setAttribute("tabindex", "0");
    container.setAttribute("aria-label", runtime.youtubePlayAriaLabel);

    const img = document.createElement("img");
    img.src = `${runtime.thumbnailBaseUrl}${videoId}/${runtime.thumbnailFile}`;
    img.alt = runtime.youtubeThumbnailAlt;
    img.className =
      "w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300";

    const playButtonWrapper = document.createElement("div");
    playButtonWrapper.className =
      "absolute inset-0 flex items-center justify-center pointer-events-none";

    const playLabel = document.createElement("span");
    playLabel.className =
      "bg-brand-lime text-black font-black px-6 py-3 border-4 border-white shadow-neo-paper-4 text-lg md:text-xl transform group-hover:scale-105 transition-transform";
    playLabel.textContent = runtime.youtubePlayLabel;
    playButtonWrapper.appendChild(playLabel);

    container.replaceChildren(img, playButtonWrapper);

    let videoActivated = false;
    const activateVideo = (restoreFocus = false) => {
      if (videoActivated) return;
      videoActivated = true;

      const iframe = document.createElement("iframe");
      iframe.width = "100%";
      iframe.height = "100%";
      iframe.src = `${runtime.playerBaseUrl}${videoId}${runtime.autoplayQuery}`;
      iframe.title = runtime.youtubePlayerTitle;
      iframe.setAttribute(
        "allow",
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
      );
      iframe.allowFullscreen = true;
      iframe.className = "absolute top-0 left-0 w-full h-full";

      container.className = "youtube-defer relative w-full aspect-video my-10 bg-surface-card";
      container.removeAttribute("role");
      container.removeAttribute("tabindex");
      container.removeAttribute("aria-label");
      container.replaceChildren(iframe);
      if (restoreFocus) iframe.focus();
    };

    container.addEventListener("click", () => activateVideo());
    container.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activateVideo(true);
      }
    });
  });
}

function initializeGiscus(runtime: GiscusRuntime | null) {
  if (!runtime) return;

  const section = document.querySelector<HTMLElement>("[data-giscus-config]");
  if (!section) return;

  const button = section.querySelector<HTMLButtonElement>("#load-giscus-btn");
  const container = section.querySelector<HTMLElement>("#giscus-container");
  if (!button || !container) return;

  let isLoading = false;
  button.addEventListener("click", () => {
    if (isLoading || container.querySelector("iframe")) return;

    isLoading = true;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = runtime.loadingText;

    const script = document.createElement("script");
    script.src = runtime.scriptUrl;
    script.setAttribute("data-repo", runtime.repo);
    script.setAttribute("data-repo-id", runtime.repoId);
    script.setAttribute("data-category", runtime.category);
    script.setAttribute("data-category-id", runtime.categoryId);
    script.setAttribute("data-mapping", "pathname");
    script.setAttribute("data-strict", "0");
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "bottom");
    script.setAttribute("data-theme", "noborder_dark");
    script.setAttribute("data-lang", runtime.giscusLang);
    script.setAttribute("crossorigin", "anonymous");
    script.async = true;

    script.onload = () => {
      button.hidden = true;
      button.removeAttribute("aria-busy");
      isLoading = false;
    };

    script.onerror = () => {
      script.remove();
      isLoading = false;
      button.disabled = false;
      button.removeAttribute("aria-busy");
      button.textContent = runtime.retryText;
    };

    container.appendChild(script);
  });
}

function initializeArticleEnhancements() {
  initializeReadingProgress();

  const mainContent = document.getElementById("main-content");
  initializeYoutubeEmbeds(readRuntimeData<YoutubeRuntime>(mainContent, "youtubeRuntime"));

  const giscusSection = document.querySelector<HTMLElement>("[data-giscus-config]");
  initializeGiscus(readRuntimeData<GiscusRuntime>(giscusSection, "giscusConfig"));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeArticleEnhancements, { once: true });
} else {
  initializeArticleEnhancements();
}
