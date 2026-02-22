import { useMemo, useRef } from 'react';
import SyntaxHighlighter from 'react-syntax-highlighter';
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { Copy, Download, Upload, ClipboardPaste } from 'lucide-react';
import useFlowStore from '../../store/useFlowStore';
import useToastStore from '../../store/useToastStore';
import { toJSON } from '../../utils/jsonTransform';

export function JSONPreview() {
  const nodes = useFlowStore(s => s.nodes);
  const edges = useFlowStore(s => s.edges);
  const importJSON = useFlowStore(s => s.importJSON);
  const push = useToastStore(s => s.push);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const jsonStr = useMemo(
    () => JSON.stringify(toJSON(nodes, edges), null, 2),
    [nodes, edges],
  );

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonStr);
    push('Copied to clipboard', 'success');
  };

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flow.json';
    a.click();
    URL.revokeObjectURL(url);
    push('Downloaded flow.json', 'success');
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      importJSON(text);
      push('Imported from clipboard', 'success');
    } catch {
      push('Could not read clipboard', 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      file.text().then(text => {
        importJSON(text);
        push('Flow imported', 'success');
      });
    }
    e.target.value = '';
  };

  const iconBtn = 'p-1.5 text-slate-500 hover:text-bolna-teal rounded hover:bg-bolna-card transition-colors';

  return (
    <div className="p-4 flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-white text-sm tracking-tight">JSON Output</h2>
        <div className="flex gap-0.5">
          <button onClick={handleCopy} className={iconBtn} title="Copy JSON" aria-label="Copy JSON">
            <Copy size={14} />
          </button>
          <button onClick={handleDownload} className={iconBtn} title="Download JSON" aria-label="Download JSON">
            <Download size={14} />
          </button>
          <button onClick={handlePasteFromClipboard} className={iconBtn} title="Paste JSON from clipboard" aria-label="Paste from clipboard">
            <ClipboardPaste size={14} />
          </button>
          <button onClick={() => fileInputRef.current?.click()} className={iconBtn} title="Import JSON file" aria-label="Import JSON file">
            <Upload size={14} />
          </button>
        </div>
      </div>
      <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />
      <div className="flex-1 overflow-auto rounded-lg border border-bolna-border bg-bolna-card/50">
        <SyntaxHighlighter
          language="json"
          style={atomOneDark}
          customStyle={{
            margin: 0,
            padding: '12px',
            fontSize: '11.5px',
            lineHeight: '1.6',
            background: 'transparent',
          }}
        >
          {jsonStr}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
