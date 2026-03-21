import { useEffect, useRef, useState } from 'react';
import kuromoji from 'kuromoji';

type KuromojiStatus = 'loading' | 'ready' | 'error';

type KuromojiTokenizer = ReturnType<typeof kuromoji.builder> extends { build: (cb: (err: Error, tokenizer: infer T) => void) => void } ? T : never;

export function useKuromoji() {
  const [status, setStatus] = useState<KuromojiStatus>('loading');
  const tokenizerRef = useRef<KuromojiTokenizer | null>(null);

  useEffect(() => {
    kuromoji.builder({ dicPath: '/dict/' }).build((err, tokenizer) => {
      if (err) {
        console.error('kuromoji build error:', err);
        setStatus('error');
        return;
      }
      tokenizerRef.current = tokenizer;
      setStatus('ready');
    });
  }, []);

  function tokenize(text: string): kuromoji.IpadicFeatures[] {
    if (!tokenizerRef.current || status !== 'ready') return [];
    return tokenizerRef.current.tokenize(text);
  }

  return { status, tokenize };
}
