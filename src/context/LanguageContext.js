'use client'
import { createContext, useContext, useState } from "react";
import en from "../../messages/en.json";
import de from "../../messages/de.json";

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("de");
  const translations = { en, de };

  const switchLanguage = (lang) => {
    setLanguage(lang);
  };

  const getLanguage = () => {
    return language;
  };

  return (
    <LanguageContext.Provider value={{ t: translations[language], switchLanguage, getLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }

  return context;
};

// Default export for the provider
export default LanguageProvider;
