import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Vyx',
  tagline: 'A statically typed, embeddable scripting language with a fast bytecode VM.',
  favicon: 'img/favicon.svg',

  future: {
    v4: true,
  },

  url: 'https://hadeshiki.github.io',
  baseUrl: '/vyxlang-docs/',

  organizationName: 'HadeShiki',
  projectName: 'vyxlang-docs',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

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
      copyright: `Copyright © ${new Date().getFullYear()} Vyx. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: {
        plain: {
          color: '#f4ead5',
          backgroundColor: '#0f0f11',
        },
        styles: [
          {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: '#8f8673', fontStyle: 'italic'}},
          {types: ['punctuation'], style: {color: '#b8ae99'}},
          {types: ['namespace'], style: {opacity: 0.7}},
          {types: ['property', 'tag', 'constant', 'symbol', 'deleted'], style: {color: '#f2a8bd'}},
          {types: ['boolean', 'number'], style: {color: '#f7bfcf'}},
          {types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'], style: {color: '#f4ead5'}},
          {types: ['operator', 'entity', 'url', 'variable'], style: {color: '#f2a8bd'}},
          {types: ['atrule', 'attr-value', 'function', 'class-name'], style: {color: '#ffd9e4'}},
          {types: ['keyword'], style: {color: '#f2a8bd', fontWeight: 'bold'}},
          {types: ['regex', 'important'], style: {color: '#ffd9e4'}},
        ],
      },
    },
  } satisfies Preset.ThemeConfig,
};

export default config;