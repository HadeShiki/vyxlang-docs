import siteConfig from '@generated/docusaurus.config';
import type * as PrismNamespace from 'prismjs';
import type {Optional} from 'utility-types';
import {vyxLanguage} from '../prism/vyxLanguage';

const loadedLanguages = new Set<string>();

function loadLanguage(PrismObject: typeof PrismNamespace, language: string): void {
  const name = language.trim().toLowerCase();
  if (!name || loadedLanguages.has(name)) {
    return;
  }

  try {
    if (name === 'vyx') {
      PrismObject.languages.vyx = vyxLanguage;
    } else {
      if (name === 'php') {
        require('prismjs/components/prism-markup-templating.js');
      }
      require(`prismjs/components/prism-${name}`);
    }
    loadedLanguages.add(name);
  } catch (error) {
    console.warn(`[prism] skipped unknown language "${language}"`, error);
  }
}

export default function prismIncludeLanguages(
  PrismObject: typeof PrismNamespace,
): void {
  if (!PrismObject?.languages) {
    console.warn('[prism] Prism instance is unavailable; syntax highlighting is disabled');
    return;
  }

  const {themeConfig} = siteConfig;
  const prism = themeConfig.prism as {additionalLanguages?: string[]} | undefined;
  const additionalLanguages = prism?.additionalLanguages ?? [];

  const PrismBefore = globalThis.Prism;
  globalThis.Prism = PrismObject;

  try {
    loadLanguage(PrismObject, 'vyx');
    additionalLanguages.forEach((language) => loadLanguage(PrismObject, language));
  } finally {
    delete (globalThis as Optional<typeof globalThis, 'Prism'>).Prism;
    if (typeof PrismBefore !== 'undefined') {
      globalThis.Prism = PrismBefore;
    }
  }
}
