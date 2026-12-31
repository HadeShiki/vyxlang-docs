import type {LoadContext, Plugin} from '@docusaurus/types';

export default function devTestPagesPlugin(context: LoadContext): Plugin {
  const isDev = process.env.NODE_ENV === 'development';

  return {
    name: 'vyx-dev-test-pages',
    contentLoaded({actions}) {
      if (!isDev) {
        return;
      }
      const base = context.baseUrl.replace(/\/$/, '');
      actions.addRoute({
        path: `${base}/dev/tests`,
        component: '@site/src/dev/DevTestsIndex.tsx',
        exact: true,
      });
      actions.addRoute({
        path: `${base}/dev/404`,
        component: '@site/src/dev/DevNotFound.tsx',
        exact: true,
      });
      actions.addRoute({
        path: `${base}/dev/error`,
        component: '@site/src/dev/DevError.tsx',
        exact: true,
      });
    },
  };
}
