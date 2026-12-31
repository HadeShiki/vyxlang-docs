import React, { useState, useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { StreamLanguage } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';

const VYX_KEYWORDS = new Set(['fn', 'struct', 'let', 'print', 'if', 'else', 'return', 'chan', 'spawn', 'recv', 'send', 'chanNew', 'chanSend', 'chanRecv']);
const VYX_TYPES = new Set(['i32', 'i64', 'f32', 'f64', 'bool', 'string', 'Channel', 'Point']);

const EXAMPLES = {
  'Hello World': `fn main() {
    print("Hello, Vyx");
}`,
  'Structs': `struct Point { x: i32, y: i32 };

fn sum(p: Point): i32 {
    return p.x + p.y;
}

fn main() {
    let p: Point;
    p.x = 3;
    p.y = 4;
    print(sum(p));
}`,
  'Channels': `fn worker(ch: Channel<i32>) {
    chanSend(ch, 42);
}

fn main() {
    let ch: Channel<i32> = chanNew<i32>();
    spawn worker(ch);
    let v: i32 = chanRecv(ch);
    print(v);
}`
};

const vyxParser = {
  token(stream, state) {
    if (stream.eatSpace()) return null;
    if (stream.match('//')) { stream.skipToEnd(); return 'comment'; }
    if (stream.peek() === '"') {
      stream.next();
      while (!stream.eol()) {
        const ch = stream.next();
        if (ch === String.fromCharCode(92)) stream.next();
        else if (ch === '"') break;
      }
      return 'string';
    }
    if (stream.match(/^[0-9]+(\.[0-9]+)?/)) return 'number';
    if (stream.match(/^[a-zA-Z_][a-zA-Z0-9_]*/)) {
      const word = stream.current();
      if (VYX_KEYWORDS.has(word)) return 'keyword';
      if (VYX_TYPES.has(word)) return 'typeName';
      return 'variableName';
    }
    if (stream.match(/^[{}()\[\],;:.]/)) return 'punctuation';
    if (stream.match(/^[+\-*/%=<>!&|]+/)) return 'operator';
    stream.next();
    return null;
  }
};

const vyxLanguage = StreamLanguage.define(vyxParser);

const highlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#ff6b9d', fontWeight: 'bold' },
  { tag: tags.typeName, color: '#79c0ff' },
  { tag: tags.string, color: '#a5d6ff' },
  { tag: tags.number, color: '#79c0ff' },
  { tag: tags.comment, color: '#6a737d' },
  { tag: tags.variableName, color: '#f4ead5' },
  { tag: tags.punctuation, color: '#f4ead5' },
  { tag: tags.operator, color: '#ff6b9d' },
]);

export default function Playground() {
  const [output, setOutput] = useState('');
  const [selectedExample, setSelectedExample] = useState('Hello World');
  const editorRef = useRef(null);
  const viewRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current) return;

    const state = EditorState.create({
      doc: EXAMPLES['Hello World'],
      extensions: [
        basicSetup,
        vyxLanguage,
        syntaxHighlighting(highlightStyle),
        EditorView.theme({
          '&': { background: '#1a1a1a', color: '#f4ead5', height: '300px' },
          '.cm-content': { fontFamily: "'JetBrains Mono', monospace", fontSize: '14px' },
          '.cm-gutters': { background: '#1a1a1a', color: '#6a737d', border: 'none' },
          '.cm-activeLine': { background: 'transparent' },
          '.cm-selectionBackground': { background: '#3a3a3a' },
          '.cm-cursor': { borderLeftColor: '#f4ead5' },
          '.cm-focused .cm-selectionBackground': { background: '#3a3a3a' },
        }),
      ],
    });

    const view = new EditorView({ state, parent: editorRef.current });
    viewRef.current = view;

    // Handle Ctrl+S / Cmd+S to prevent browser save dialog
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        setOutput('Save locally: copy the code and save to a .vyx file, then run with vyx run.');
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      view.destroy();
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleCopy = () => {
    if (viewRef.current) {
      const code = viewRef.current.state.doc.toString();
      navigator.clipboard.writeText(code).then(() => {
        setOutput(`Code copied to clipboard. Save it to a file and run:\n\n  vyx run your_file.vyx`);
      }).catch(() => {
        setOutput('Copy failed. Please select and copy manually.');
      });
    }
  };

  const handleClear = () => {
    if (viewRef.current) {
      viewRef.current.dispatch({
        changes: { from: 0, to: viewRef.current.state.doc.length, insert: '' }
      });
    }
    setOutput('');
  };

  const handleDownload = () => {
    if (viewRef.current) {
      const code = viewRef.current.state.doc.toString();
      const blob = new Blob([code], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'main.vyx';
      a.click();
      URL.revokeObjectURL(url);
      setOutput('Downloaded as main.vyx');
    }
  };

  const handleLoadExample = (name) => {
    setSelectedExample(name);
    if (viewRef.current) {
      viewRef.current.dispatch({
        changes: { from: 0, to: viewRef.current.state.doc.length, insert: EXAMPLES[name] }
      });
    }
  };

  return (
    <div style={{fontFamily: "'JetBrains Mono', monospace"}}>
      <h3>Vyx Playground</h3>
      <p style={{color: '#666', fontSize: '0.9em'}}>
        Actual execution requires the Vyx compiler installed locally. No code is sent to a server.
      </p>
      <div style={{marginBottom: '8px', display: 'flex', gap: '8px', alignItems: 'center'}}>
        <label style={{fontSize: '14px', color: '#f4ead5'}}>Example:</label>
        <select
          value={selectedExample}
          onChange={e => handleLoadExample(e.target.value)}
          style={{padding: '4px 8px', background: '#1a1a1a', color: '#f4ead5', border: '1px solid #333', borderRadius: '4px', fontSize: '14px'}}
        >
          {Object.keys(EXAMPLES).map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>
      <div
        ref={editorRef}
        style={{border: '1px solid #333', borderRadius: '4px', marginBottom: '12px'}}
      />
      <div style={{display: 'flex', gap: '8px', marginBottom: '12px'}}>
        <button
          onClick={handleCopy}
          style={{
            flex: 1, padding: '8px 16px', background: '#ff6b9d',
            color: '#fff', border: 'none', borderRadius: '4px',
            cursor: 'pointer', fontSize: '14px'
          }}
        >
          Copy for local run
        </button>
        <button
          onClick={handleDownload}
          style={{
            flex: 1, padding: '8px 16px', background: '#28a745',
            color: '#fff', border: 'none', borderRadius: '4px',
            cursor: 'pointer', fontSize: '14px'
          }}
        >
          Download .vyx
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
        {output || 'Enter Vyx code above, then copy/download and run locally (or Clear to start over).'}
      </pre>
    </div>
  );
}
