import { appConfig } from "../config/env";

const CONFIGS_KEY = "bookingSaasApiConfigs";
const ACTIVE_CONFIG_KEY = "bookingSaasActiveApiConfigId";
const SESSION_KEY_KEY = "bookingQuoteApiKey";

function safeParse(value, fallback) {
  try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
}

export function readApiConfigs() {
  const stored = safeParse(localStorage.getItem(CONFIGS_KEY), []);
  if (Array.isArray(stored) && stored.length) return stored;
  return [{
    id: "default-production",
    name: "Staylane Render Backend",
    baseUrl: appConfig.apiBaseUrl,
    environment: appConfig.apiBaseUrl.includes("localhost") ? "development" : "production",
    createdAt: new Date().toISOString()
  }];
}

export function readActiveApiConfig() {
  const configs = readApiConfigs();
  const activeId = localStorage.getItem(ACTIVE_CONFIG_KEY);
  return configs.find((item) => item.id === activeId) || configs[0];
}

export function writeApiConfigs(configs, activeId) {
  localStorage.setItem(CONFIGS_KEY, JSON.stringify(configs));
  if (activeId) localStorage.setItem(ACTIVE_CONFIG_KEY, activeId);
}

export function readWebsiteApiKey() {
  return sessionStorage.getItem(SESSION_KEY_KEY) || "";
}

export function writeWebsiteApiKey(value) {
  if (value) sessionStorage.setItem(SESSION_KEY_KEY, value);
  else sessionStorage.removeItem(SESSION_KEY_KEY);
}

export function normalizeBaseUrl(value) {
  const url = String(value || "").trim().replace(/\/+$/, "");
  if (!url) throw new Error("Backend base URL is required.");
  let parsed;
  try { parsed = new URL(url); } catch { throw new Error("Enter a valid URL including https:// or http://."); }
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only HTTP and HTTPS URLs are supported.");
  if (parsed.username || parsed.password) throw new Error("Do not put credentials in the backend URL.");
  return url;
}
