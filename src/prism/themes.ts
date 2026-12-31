import {themes as prismThemes} from 'prism-react-renderer';
import type {PrismTheme} from 'prism-react-renderer';

const vyxLightTokens: PrismTheme['styles'] = [
  {types: ['attribute', 'type'], style: {color: '#c2185b', fontWeight: '600'}},
  {types: ['builtin'], style: {color: '#9d174d'}},
  {types: ['function'], style: {color: '#0b0b0d', fontWeight: '600'}},
  {types: ['class-name'], style: {color: '#7a0f3c'}},
  {types: ['keyword'], style: {color: '#c2185b', fontWeight: '700'}},
];

const vyxDarkTokens: PrismTheme['styles'] = [
  {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: '#8f8673', fontStyle: 'italic'}},
  {types: ['punctuation'], style: {color: '#b8ae99'}},
  {types: ['namespace'], style: {opacity: 0.7}},
  {types: ['property', 'tag', 'constant', 'symbol', 'deleted'], style: {color: '#f2a8bd'}},
  {types: ['boolean', 'number'], style: {color: '#f7bfcf'}},
  {types: ['selector', 'attr-name', 'string', 'char', 'inserted'], style: {color: '#f4ead5'}},
  {types: ['operator', 'entity', 'url', 'variable'], style: {color: '#f2a8bd'}},
  {types: ['atrule', 'attr-value'], style: {color: '#ffd9e4'}},
  {types: ['attribute', 'type', 'builtin'], style: {color: '#f7bfcf'}},
  {types: ['function'], style: {color: '#ffd9e4', fontWeight: '600'}},
  {types: ['class-name'], style: {color: '#f4ead5', fontWeight: '600'}},
  {types: ['keyword'], style: {color: '#f2a8bd', fontWeight: 'bold'}},
  {types: ['regex', 'important'], style: {color: '#ffd9e4'}},
];

export const lightPrismTheme: PrismTheme = {
  ...prismThemes.github,
  styles: [...prismThemes.github.styles, ...vyxLightTokens],
};

export const darkPrismTheme: PrismTheme = {
  plain: {
    color: '#f4ead5',
    backgroundColor: '#0f0f11',
  },
  styles: vyxDarkTokens,
};
