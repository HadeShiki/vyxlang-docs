import React, { useState, useRef, useEffect } from 'react';

const VYX_KEYWORDS = ['fn', 'struct', 'let', 'print', 'if', 'else', 'return', 'chan', 'spawn', 'recv', 'send', 'chanNew', 'chanSend', 'chanRecv'];
const VYX_TYPES = ['i32', 'i64', 'f32', 'f64', 'bool', 'string', 'Channel', 'Point'];

function highlightCode(text) {
  if (!text) return '';
  // Escape HTML
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Step 1: Extract strings and comments into placeholders so keywords/types
  // inside them are not matched.
  const placeholders = [];
  const ph = (i) => String.fromCharCode(0) + 'PH_' + i + String.fromCharCode(0);

  // Strings
  html = html.replace(/"([^"]*)"/g, (match) => {
    placeholders.push('<span style="color:#a5d6ff">' + match + '</span>');
    return ph(placeholders.length - 1);
  });
  // Line comments
  html = html.replace(/\/\/.*/g, (match) => {
    placeholders.push('<span style="color:#6a737d">' + match + '</span>');
    return ph(placeholders.length - 1);
  });

  // Step 2: Highlight keywords and types in the remaining code.
  VYX_KEYWORDS.forEach(kw => {
    const re = new RegExp('\b(' + kw + ')\b', 'g');
    html = html.replace(re, '<span style="color:#ff6b9d;font-weight:bold">$1</span>');
  });
  VYX_TYPES.forEach(t => {
    const re = new RegExp('\b(' + t + ')\b', 'g');
    html = html.replace(re, '<span style="color:#79c0ff">$1</span>');
  });
  // Highlight numbers
  html = html.replace(/(\d+)/g, '<span style="color:#79c0ff">$1</span>');

  // Step 3: Restore strings and comments.
  const ph_re = new RegExp(String.fromCharCode(0) + 'PH_(\d+)' + String.fromCharCode(0), 'g');
  html = html.replace(ph_re, (_, i) => placeholders[parseInt(i, 10)]);
  return html;
}

export default function Playground() {
  const [code, setCode] = useState(`fn main() {
    print("Hello, Vyx");
}`);
  const [output, setOutput] = useState('');
  const overlayRef = useRef(null);
  const textareaRef = useRef(null);
  const gutterRef = useRef(null);

  const syncScroll = () => {
    if (overlayRef.current && textareaRef.current) {
      overlayRef.current.scrollTop = textareaRef.current.scrollTop;
      overlayRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleRun = () => {
    setOutput(`To run this code, use the Vyx compiler locally:

  vyx run your_file.vyx

Example expected output:
  Hello, Vyx`);
  };

  const handleClear = () => {
    setCode('');
    setOutput('');
  };

  const NL = String.fromCharCode(10);
  const lineCount = code ? code.split(NL).length : 1;
  const lineNumbers = Array.from({length: lineCount}, (_, i) => i + 1).join(NL);

  return (
    <div style={{fontFamily: "'JetBrains Mono', monospace"}}>
      <h3>Vyx Playground</h3>
      <p style={{color: '#666', fontSize: '0.9em'}}>
        Actual execution requires the Vyx compiler installed locally. No code is sent to a server.
      </p>
      <div style={{display: 'flex', width: '100%', height: '300px', marginBottom: '12px', border: '1px solid #333', borderRadius: '4px', overflow: 'hidden'}}>
        {/* Line number gutter */}
        <div
          ref={gutterRef}
          style={{
            width: '40px', height: '100%', padding: '12px 8px',
            fontSize: '14px', lineHeight: '1.5', textAlign: 'right',
            background: '#1a1a1a', color: '#6a737d', overflow: 'hidden',
            userSelect: 'none', whiteSpace: 'pre', flexShrink: 0
          }}
        >
          {lineNumbers}
        </div>
        {/* Editor area */}
        <div style={{position: 'relative', flex: 1, height: '100%'}}>
          {/* Overlay for syntax highlighting */}
          <div
            ref={overlayRef}
            style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              padding: '12px', fontSize: '14px', lineHeight: '1.5',
              pointerEvents: 'none', overflow: 'hidden', whiteSpace: 'pre',
              background: '#1a1a1a', color: '#f4ead5',
              zIndex: 0
            }}
            dangerouslySetInnerHTML={{__html: highlightCode(code) + String.fromCharCode(10)}}
          />
          {/* Transparent textarea on top */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={e => setCode(e.target.value)}
            onScroll={syncScroll}
            spellCheck={false}
            style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              width: '100%', height: '100%', fontSize: '14px', lineHeight: '1.5',
              padding: '12px', border: 'none', borderRadius: '0',
              background: 'transparent', color: 'transparent', caretColor: '#f4ead5',
              resize: 'none', outline: 'none', zIndex: 1,
              fontFamily: "'JetBrains Mono', monospace"
            }}
            placeholder="fn main() { print(Hello, Vyx); }"
          />
        </div>
      </div>
      <div style={{display: 'flex', gap: '8px', marginBottom: '12px'}}>
        <button
          onClick={handleRun}
          style={{
            flex: 1, padding: '8px 16px', background: '#ff6b9d',
            color: '#fff', border: 'none', borderRadius: '4px',
            cursor: 'pointer', fontSize: '14px'
          }}
        >
          Run
        </button>
        <button
          onClick={handleClear}
          style={{
            flex: 1, padding: '8px 16px', background: '#6c757d',
            color: '#fff', border: 'none', borderRadius: '4px',
            cursor: 'pointer', fontSize: '14px'
          }}
        >
          Clear
        </button>
      </div>
      <pre
        style={{
          background: '#1a1a1a', color: '#f4ead5', padding: '12px',
          borderRadius: '4px', fontSize: '14px', whiteSpace: 'pre-wrap',
          border: '1px solid #333'
        }}
      >
        {output || 'Enter Vyx code above and click Run (or Clear to start over).'}
      </pre>
    </div>
  );
}
