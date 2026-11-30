import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readActiveApiConfig, readApiConfigs, writeApiConfigs } from "../utils/apiConfig";

const ApiConfigContext = createContext(null);

export function ApiConfigProvider({ children }) {
  const [configs, setConfigs] = useState(() => readApiConfigs());
  const [activeConfigId, setActiveConfigId] = useState(() => readActiveApiConfig()?.id || "");

  useEffect(() => { writeApiConfigs(configs, activeConfigId); }, [configs, activeConfigId]);

  const saveConfig = useCallback((config) => {
    setConfigs((current) => {
      const exists = current.some((item) => item.id === config.id);
      return exists ? current.map((item) => item.id === config.id ? config : item) : [...current, config];
    });
  }, []);

  const removeConfig = useCallback((id) => {
    const remaining = configs.filter((item) => item.id !== id);
    if (!remaining.length) return;
    setConfigs(remaining);
    if (activeConfigId === id) setActiveConfigId(remaining[0].id);
  }, [configs, activeConfigId]);

  const value = useMemo(() => ({
    configs,
    activeConfig: configs.find((item) => item.id === activeConfigId) || configs[0] || null,
    activeConfigId,
    setActiveConfigId,
    saveConfig,
    removeConfig
  }), [configs, activeConfigId, saveConfig, removeConfig]);

  return <ApiConfigContext.Provider value={value}>{children}</ApiConfigContext.Provider>;
}

export function useApiConfig() {
  const value = useContext(ApiConfigContext);
  if (!value) throw new Error("useApiConfig must be used inside ApiConfigProvider");
  return value;
}
