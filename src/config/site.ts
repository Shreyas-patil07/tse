const cleanNumber = (value: string) => value.replace(/\D/g, "");

export const site = {
  name: "TSE Agency",
  description:
    "Business and technology solutions for operational challenges, digital products and connected workflows.",
  url: (import.meta.env.PUBLIC_SITE_URL || "https://tse-agency-pr-ee53.vercel.app").replace(/\/$/, ""),
  email: "connect@tseagency.in",
  phones: [
    { label: "Project desk", value: "+91 96536 04788", tel: "+919653604788" },
    { label: "Direct line", value: "+91 77387 71501", tel: "+917738771501" },
  ],
  location: "Mumbai, India",
  hours: "Monday–Friday, 09:30–18:30 IST",
  whatsappNumber: cleanNumber(import.meta.env.PUBLIC_WHATSAPP_NUMBER || "919653604788"),
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || "",
  analyticsToken: import.meta.env.PUBLIC_CF_WEB_ANALYTICS_TOKEN || "",
  googleVerification: import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  bingVerification: import.meta.env.PUBLIC_BING_SITE_VERIFICATION || "",
};

export const whatsappUrl = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(
  "Hi TSE Agency, I would like to discuss a project.",
)}`;
