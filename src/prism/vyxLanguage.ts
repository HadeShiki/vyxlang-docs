import type {Grammar} from 'prismjs';

export const vyxLanguage: Grammar = {
  comment: [
    {pattern: /\/\/[^\n]*/, greedy: true},
    {pattern: /\/\*[\s\S]*?\*\//, greedy: true},
  ],
  string: {pattern: /"(?:\\.|[^"\\\n])*"/, greedy: true},
  attribute: {pattern: /!\[[^\]]*\](?!\s*=)/, greedy: true},
  keyword:
    /\b(?:let|const|fn|import|return|if|else|while|do|for|in|break|continue|struct|enum|try|catch|extern|lib|spawn|yield)\b/,
  boolean: /\b(?:true|false|nil)\b/,
  type: /\b(?:int|float|double|string|str|bool|void|i8|i16|i32|i64|u8|u16|u32|u64|f32|f64)\b/,
  'class-name': /\b[A-Z][A-Za-z0-9_]*\b/,
  builtin:
    /\b(?:print|println|len|newArray|dict|dictGet|dictHas|dictKeys|dictLen|error)\b/,
  function: /\b[A-Za-z_]\w*(?=\s*\()/,
  number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)\b/,
  operator: /&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|[+\-*/%=!<>?:]/,
  punctuation: /[{}[\];(),.]/,
};
