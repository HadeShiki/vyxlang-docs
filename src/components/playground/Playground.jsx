import React, { useState, useEffect, useRef } from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { StreamLanguage } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';

const VYX_KEYWORDS = new Set(['fn', 'struct', 'let', 'print', 'if', 'else', 'return', 'chan', 'spawn', 'recv', 'send', 'chanNew', 'chanSend', 'chanRecv']);
const VYX_TYPES = new Set(['i32', 'i64', 'f32', 'f64', 'bool', 'string', 'Channel', 'Point']);

const EXAMPLES = {
  'Hello World': `fn main() {\n    print("Hello, Vyx");\n}`,
  'Structs': `struct Point { x: i32, y: i32 };\n\nfn sum(p: Point): i32 {\n    return p.x + p.y;\n}\n\nfn main() {\n    let p: Point;\n    p.x = 3;\n    p.y = 4;\n    print(sum(p));\n}`,
  'Channels': `fn worker(ch: Channel<i32>) {\n    chanSend(ch, 42);\n}\n\nfn main() {\n    let ch: Channel<i32> = chanNew<i32>();\n    spawn worker(ch);\n    let v: i32 = chanRecv(ch);\n    print(v);\n}`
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

const STORAGE_KEY = 'vyx-playground-code';

function encodeShareCode(code) {
  const bytes = new TextEncoder().encode(code);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeShareCode(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export default function Playground() {
  const [output, setOutput] = useState({ stdout: '', stderr: '', exitCode: null });
  const [isRunning, setIsRunning] = useState(false);
  const [selectedExample, setSelectedExample] = useState('Hello World');
  const [shareStatus, setShareStatus] = useState('');
  const {siteConfig} = useDocusaurusContext();
  const apiUrl = (siteConfig && siteConfig.customFields && siteConfig.customFields.playgroundApiUrl) || 'http://127.0.0.1:8787/api/run';
  const editorRef = useRef(null);
  const viewRef = useRef(null);
  const abortControllerRef = useRef(null);
  const runRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current) return;

    let initialCode = EXAMPLES['Hello World'];
    try {
      const params = new URLSearchParams(window.location.search);
      const shared = params.get('code');
      if (shared) {
        const decoded = decodeShareCode(shared);
        if (decoded) initialCode = decoded;
      } else {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) initialCode = saved;
      }
    } catch {}

    const state = EditorState.create({
      doc: initialCode,
      extensions: [
        basicSetup,
        vyxLanguage,
        syntaxHighlighting(highlightStyle),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            try {
              window.localStorage.setItem(STORAGE_KEY, update.state.doc.toString());
            } catch {}
          }
        }),
        EditorView.theme({
          '&': { background: '#1a1a1a', color: '#f4ead5', height: '100%' },
          '.cm-content': { fontFamily: "'JetBrains Mono', monospace", fontSize: '14px' },
          '.cm-gutters': {
            background: '#1a1a1a',
            color: '#f2a8bd',
            border: 'none',
            borderRight: '1px solid rgba(242, 168, 189, 0.28)',
            boxShadow: '1px 0 8px rgba(242, 168, 189, 0.16)',
          },
          '.cm-lineNumbers .cm-gutterElement': {
            color: '#f2a8bd',
            textShadow: '0 0 8px rgba(242, 168, 189, 0.55)',
            opacity: '0.85',
            padding: '0 8px 0 10px',
          },
          '.cm-activeLine': { background: 'transparent' },
          '.cm-activeLineGutter': {
            background: 'rgba(242, 168, 189, 0.12)',
            color: '#ffe3ed',
          },
          '.cm-selectionBackground': { background: '#3a3a3a' },
          '.cm-cursor': { borderLeftColor: '#f4ead5' },
          '.cm-focused .cm-selectionBackground': { background: '#3a3a3a' },
        }),
      ],
    });

    const view = new EditorView({ state, parent: editorRef.current });
    viewRef.current = view;

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (runRef.current) runRef.current();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      view.destroy();
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleRun = async () => {
    if (!viewRef.current) return;
    const code = viewRef.current.state.doc.toString();
    setIsRunning(true);
    setOutput({ stdout: '', stderr: '', exitCode: null });

    // Abort controller for timeout
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('Backend returned a non-JSON response (HTTP ' + response.status + '). Is the playground backend running?');
      }

      if (!response.ok) {
        throw new Error(data.error || ('HTTP ' + response.status));
      }

      setOutput({
        stdout: data.stdout || '',
        stderr: data.stderr || '',
        exitCode: data.exitCode ?? 0,
      });
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        setOutput({ stdout: '', stderr: 'Execution timed out.', exitCode: 1 });
      } else {
        const hint = err.name === 'TypeError' ? String.fromCharCode(10, 10) + 'Cannot reach the playground backend at ' + apiUrl + '. Start it with: node server/index.mjs' : '';
        setOutput({ stdout: '', stderr: 'Error: ' + err.message + hint, exitCode: 1 });
      }
    } finally {
      setIsRunning(false);
      abortControllerRef.current = null;
    }
  };

  runRef.current = handleRun;

  const handleClear = () => {
    if (viewRef.current) {
      viewRef.current.dispatch({
        changes: { from: 0, to: viewRef.current.state.doc.length, insert: '' }
      });
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setOutput({ stdout: '', stderr: '', exitCode: null });
  };

  const handleLoadExample = (name) => {
    setSelectedExample(name);
    if (viewRef.current) {
      viewRef.current.dispatch({
        changes: { from: 0, to: viewRef.current.state.doc.length, insert: EXAMPLES[name] }
      });
    }
  };

  const handleShare = async () => {
    if (!viewRef.current) return;
    const code = viewRef.current.state.doc.toString();
    const url = new URL(window.location.href);
    url.searchParams.set('code', encodeShareCode(code));
    window.history.replaceState(null, '', url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
      setShareStatus('Link copied');
    } catch {
      setShareStatus('Link is in the address bar');
    }
    setTimeout(() => setShareStatus(''), 2500);
  };

  const handleDownload = () => {
    if (!viewRef.current) return;
    const code = viewRef.current.state.doc.toString();
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main.vyx';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="vyx-playground">
      <div className="vyx-playground__bar">
        <span className="vyx-playground__brand">Vyx Playground</span>
        <div className="vyx-playground__actions">
          <select
            className="vyx-playground__select"
            value={selectedExample}
            onChange={(e) => handleLoadExample(e.target.value)}
            aria-label="Load example"
          >
            {Object.keys(EXAMPLES).map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <button
            className="vyx-playground__btn vyx-playground__btn--run"
            onClick={handleRun}
            disabled={isRunning}
          >
            {isRunning ? 'Running...' : 'Run'}
          </button>
          <button className="vyx-playground__btn" onClick={handleClear}>Clear</button>
          <button className="vyx-playground__btn" onClick={handleShare}>Share</button>
          <button className="vyx-playground__btn" onClick={handleDownload}>Download</button>
          {shareStatus ? <span className="vyx-playground__status">{shareStatus}</span> : null}
        </div>
      </div>
      <div className="vyx-playground__split">
        <div className="vyx-playground__pane">
          <div className="vyx-playground__pane-header">
            <span>main.vyx</span>
            <span className="vyx-playground__hint">Ctrl+Enter to run</span>
          </div>
          <div ref={editorRef} className="vyx-playground__editor" />
        </div>
        <div className="vyx-playground__pane">
          <div className="vyx-playground__pane-header">
            <span>Output</span>
            {output.exitCode !== null && (
              <span className={output.exitCode === 0 ? 'vyx-playground__badge vyx-playground__badge--ok' : 'vyx-playground__badge vyx-playground__badge--err'}>
                exit {output.exitCode}
              </span>
            )}
          </div>
          <div className="vyx-playground__output">
            {output.stderr ? (
              <pre className="vyx-playground__stderr">{output.stderr}</pre>
            ) : null}
            {output.stdout ? (
              <pre className="vyx-playground__stdout">{output.stdout}</pre>
            ) : null}
            {!output.stdout && !output.stderr ? (
              <div className="vyx-playground__placeholder">
                {isRunning ? 'Running...' : 'Press Run to execute your Vyx code.'}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
