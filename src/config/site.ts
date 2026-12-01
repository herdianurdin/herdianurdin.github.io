import profileImage from "../assets/images/profile.webp";
import { siteUrl } from "./site-runtime.mjs";

// Identity, ownership, profile, and visual brand configuration.
export const siteConfig = {
  author: "Herdi Herdianurdin",
  url: siteUrl,
  github: "https://github.com/herdianurdin",
  linkedin: "https://www.linkedin.com/in/herdianurdin",
  socials: {
    youtube: "https://www.youtube.com/@herdianurdin",
    facebook: "https://web.facebook.com/herdianurdin3",
    instagram: "https://instagram.com/herdianurdin",
    tiktok: "https://tiktok.com/@herdianurdin",
  },
  playStore:
    "https://play.google.com/store/apps/developer?id=Herdi+Herdianurdin",
  profileImage,
  logoText: "HERDIANURDIN",
  logoHighlight: ".MY.ID",
  errorBadge: "Critical System Error",
  errorException: "> java.lang.NullPointerException",
} as const;
