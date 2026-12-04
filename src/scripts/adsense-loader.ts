import { adsenseConfig } from "../config/integrations/adsense";

if (adsenseConfig.enabled && adsenseConfig.publisherId && adsenseConfig.scriptUrl) {
  let adsLoaded = false;

  const loadAdsense = () => {
    if (adsLoaded) return;
    adsLoaded = true;

    const script = document.createElement("script");
    script.src = `${adsenseConfig.scriptUrl}?client=${adsenseConfig.publisherId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
  };

  window.addEventListener("scroll", loadAdsense, { once: true, passive: true });
  window.addEventListener("mousemove", loadAdsense, { once: true, passive: true });
  window.addEventListener("touchstart", loadAdsense, { once: true, passive: true });
  window.setTimeout(loadAdsense, adsenseConfig.loadDelayMs);
}
