import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {darkPrismTheme, lightPrismTheme} from './src/prism/themes';
import devTestPagesPlugin from './plugins/devTestPages';

const config: Config = {
  title: 'Vyx',
  tagline: 'A statically typed, embeddable scripting language with a fast bytecode VM.',
  favicon: 'img/favicon.svg?v=2',

  future: {
    v4: true,
  },

  url: 'https://hadeshiki.github.io',
  baseUrl: '/vyxlang-docs/',

  organizationName: 'HadeShiki',
  projectName: 'vyxlang-docs',

  customFields: {
    playgroundApiUrl: process.env.VYX_PLAYGROUND_API || 'http://127.0.0.1:8787/api/run',
  },

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  plugins: [devTestPagesPlugin],

  clientModules: [require.resolve('./src/clientModules/wrapTables.ts')],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['en'],
        indexDocs: true,
        indexBlog: false,
        indexPages: true,
        docsRouteBasePath: '/docs',
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
        searchResultLimits: 8,
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/HadeShiki/vyxlang-docs/edit/main/',
          routeBasePath: 'docs',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'Vyx',
      logo: {
        alt: 'Vyx logo',
        src: 'img/logo.svg',
        srcDark: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'mainSidebar',
          position: 'left',
          label: 'Docs',
        },
        {
          href: 'https://github.com/HadeShiki/Vyx-Programming-Language',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Getting started',
              to: '/docs/getting-started/installation',
            },
            {
              label: 'Language guide',
              to: '/docs/language/types',
            },
            {
              label: 'Standard library',
              to: '/docs/stdlib',
            },
            {
              label: 'CLI reference',
              to: '/docs/tooling/cli',
            },
          ],
        },
        {
          title: 'Project',
          items: [
            {
              label: 'Examples',
              to: '/docs/examples',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/HadeShiki/Vyx-Programming-Language',
            },
            {
              label: 'Documentation repo',
              href: 'https://github.com/HadeShiki/vyxlang-docs',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} HadeShiki. Built with Docusaurus.`,
    },
    prism: {
      theme: lightPrismTheme,
      darkTheme: darkPrismTheme,
      additionalLanguages: ['bash', 'powershell', 'toml'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
