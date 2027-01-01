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

export default function Playground() {
  const [output, setOutput] = useState({ stdout: '', stderr: '', exitCode: null });
  const [isRunning, setIsRunning] = useState(false);
  const [selectedExample, setSelectedExample] = useState('Hello World');
  const {siteConfig} = useDocusaurusContext();
  const apiUrl = (siteConfig && siteConfig.customFields && siteConfig.customFields.playgroundApiUrl) || 'http://127.0.0.1:8787/api/run';
  const editorRef = useRef(null);
  const viewRef = useRef(null);
  const abortControllerRef = useRef(null);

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

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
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
    setOutput({ stdout: 'Running...', stderr: '', exitCode: null });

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

  const handleClear = () => {
    if (viewRef.current) {
      viewRef.current.dispatch({
        changes: { from: 0, to: viewRef.current.state.doc.length, insert: '' }
      });
    }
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

  return (
    <div style={{fontFamily: "'JetBrains Mono', monospace"}}>
      <h3>Vyx Playground</h3>
      <p style={{color: '#666', fontSize: '0.9em'}}>
        Code is sent to the playground backend at <code>{apiUrl}</code> and executed with the Vyx compiler (10 second limit).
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
          onClick={handleRun}
          disabled={isRunning}
          style={{
            flex: 1, padding: '8px 16px', background: isRunning ? '#999' : '#ff6b9d',
            color: '#fff', border: 'none', borderRadius: '4px',
            cursor: isRunning ? 'not-allowed' : 'pointer', fontSize: '14px'
          }}
        >
          {isRunning ? 'Running...' : 'Run'}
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
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
        <div>
          <h4 style={{margin: '0 0 4px 0', fontSize: '14px', color: '#f4ead5'}}>stdout</h4>
          <pre
            style={{
              background: '#1a1a1a', color: '#f4ead5', padding: '12px',
              borderRadius: '4px', fontSize: '14px', whiteSpace: 'pre-wrap',
              border: '1px solid #333', minHeight: '60px', margin: 0
            }}
          >
            {output.stdout || '(empty)'}
          </pre>
        </div>
        <div>
          <h4 style={{margin: '0 0 4px 0', fontSize: '14px', color: '#f4ead5'}}>stderr</h4>
          <pre
            style={{
              background: '#1a1a1a', color: output.stderr ? '#ff6b9d' : '#f4ead5', padding: '12px',
              borderRadius: '4px', fontSize: '14px', whiteSpace: 'pre-wrap',
              border: '1px solid #333', minHeight: '60px', margin: 0
            }}
          >
            {output.stderr || '(empty)'}
          </pre>
        </div>
      </div>
      {output.exitCode !== null && (
        <div style={{marginTop: '8px', fontSize: '14px', color: output.exitCode === 0 ? '#28a745' : '#ff6b9d'}}>
          Exit code: {output.exitCode}
        </div>
      )}
    </div>
  );
}
