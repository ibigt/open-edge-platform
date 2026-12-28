// Copyright (C) 2025-2026 Intel Corporation
// SPDX-License-Identifier: Apache-2.0

import { createInstance, type i18n as I18n } from 'i18next';

import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import zhCN from './locales/zh-CN.json';
import zhHK from './locales/zh-HK.json';
import zhMO from './locales/zh-MO.json';
import zhTW from './locales/zh-TW.json';

const SUPPORTED_LANGUAGES = ['en', 'zh-CN', 'zh-TW', 'zh-HK', 'zh-MO'];

const resources = {
    en: { translation: en },
    'zh-CN': { translation: zhCN },
    'zh-HK': { translation: zhHK },
    'zh-MO': { translation: zhMO },
    'zh-TW': { translation: zhTW },
};

export const LANGUAGE_STORAGE_KEY = 'geti-language';

export const resolveLanguage = (language: string): string => {
    if (!language || typeof language !== 'string') return 'en';

    const tag = language.trim();
    if (tag === '') return 'en';

    try {
        const locale = new Intl.Locale(tag);

        if (locale.language === 'en') return 'en';
        if (locale.language !== 'zh') return 'en';

        const maximized = locale.maximize();

        if (maximized.script === 'Hant') {
            if (maximized.region === 'HK') return 'zh-HK';
            if (maximized.region === 'MO') return 'zh-MO';
            return 'zh-TW';
        }

        return 'zh-CN';
    } catch {
        return 'en';
    }
};

export const language = typeof window !== 'undefined' && window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'zh-CN';
if (typeof document !== 'undefined') document.documentElement.lang = language;
export const i18n = createInstance();
void i18n.use(initReactI18next).init({
    resources, lng: language, fallbackLng: 'en', supportedLngs: [...SUPPORTED_LANGUAGES],
    keySeparator: false, nsSeparator: false, initAsync: false,
    interpolation: { escapeValue: false }, react: { useSuspense: false },
});

// Only translate authored copy. Insert dynamic values after lookup so user names remain untouched.
export function tr(source: string, ...values: unknown[]): string {
    if (!source) return source;
    const key = source.replace(/\s+/g, ' ').trim();
    if (!Object.prototype.hasOwnProperty.call(en, key)) return source;
    const text = i18n.t(key, {defaultValue: source});
    return values.length ? text.replace(/\{(\d+)\}/g, (_, index) => String(values[Number(index)])) : text;
}
