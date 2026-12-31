import React, { useState } from 'react';

export default function Playground() {
  const [code, setCode] = useState(`fn main() {
    print("Hello, Vyx");
}`);

  const handleRun = () => {
    // Note: Browser execution requires WASM build. For now, show instructions.
    setCode(`To run this code, use the Vyx compiler locally:
    
vyx run your_file.vyx

Example expected output:
Hello, Vyx`);
  };

  const handleClear = () => {
    setCode('');
  };

  return (
    <div style={{fontFamily: "'JetBrains Mono', monospace"}}>
      <h3>Vyx Playground</h3>
      <p style={{color: '#666', fontSize: '0.9em'}}>
        Actual execution requires the Vyx compiler installed locally. No code is sent to a server.
      </p>
      <textarea
        value={code}
        onChange={e => setCode(e.target.value)}
        style={{
          width: '100%', height: '300px', fontSize: '14px',
          padding: '12px', border: '1px solid #ccc', borderRadius: '4px',
          background: '#1a1a1a', color: '#f4ead5', marginBottom: '12px',
          resize: 'vertical'
        }}
        placeholder="fn main() { print(Hello, Vyx); }"
      />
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
        {code || 'Enter Vyx code above and click Run (or Clear to start over).'}
      </pre>
    </div>
  );
}