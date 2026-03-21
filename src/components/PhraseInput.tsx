import { useState } from 'react';

interface Props {
  kuromojiStatus: 'loading' | 'ready' | 'error';
  onAdd: (text: string) => void;
}

export function PhraseInput({ kuromojiStatus, onAdd }: Props) {
  const [text, setText] = useState('');

  function handleAdd() {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  }

  const isDisabled = kuromojiStatus !== 'ready';

  return (
    <div style={{ marginBottom: 16 }}>
      {kuromojiStatus === 'loading' && (
        <div style={{ marginBottom: 8, color: '#888', fontSize: 13 }}>
          ⏳ 形態素解析エンジン読み込み中...
        </div>
      )}
      {kuromojiStatus === 'error' && (
        <div style={{ marginBottom: 8, color: 'red', fontSize: 13 }}>
          ❌ kuromoji の読み込みに失敗しました
        </div>
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          disabled={isDisabled}
          placeholder={isDisabled ? '読み込み中...' : '日本語フレーズを入力（例: 猫が魚を食べる）'}
          rows={2}
          style={{
            flex: 1,
            padding: '8px',
            borderRadius: 6,
            border: '1px solid #ccc',
            resize: 'vertical',
            fontSize: 14,
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAdd();
          }}
        />
        <button
          onClick={handleAdd}
          disabled={isDisabled || !text.trim()}
          style={{
            padding: '8px 20px',
            borderRadius: 6,
            border: 'none',
            background: isDisabled || !text.trim() ? '#ccc' : '#377eb8',
            color: 'white',
            cursor: isDisabled || !text.trim() ? 'not-allowed' : 'pointer',
            fontWeight: 600,
            alignSelf: 'flex-end',
          }}
        >
          追加
        </button>
      </div>
      <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>
        Ctrl+Enter でも追加できます
      </div>
    </div>
  );
}
