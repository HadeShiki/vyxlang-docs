import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  mainSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Getting started',
      collapsed: false,
      items: [
        'getting-started/installation',
        'getting-started/hello-world',
      ],
    },
    {
      type: 'category',
      label: 'Language',
      collapsed: false,
      items: [
        'language/types',
        'language/functions-and-control-flow',
        'language/data-and-modules',
        'language/modules',
        'language/error-handling',
        'language/concurrency-and-ffi',
      ],
    },
    'stdlib',
    {
      type: 'category',
      label: 'Tooling',
      items: [
        'tooling/cli',
        'tooling/packages',
        'tooling/editors',
        'tooling/embedding',
        'tooling/self-hosting',
        'tooling/playground',
      ],
    },
    'examples',
  ],
};

export default sidebars;
