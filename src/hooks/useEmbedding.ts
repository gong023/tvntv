import { useRef, useState } from 'react';
import type { AppSettings, Token } from '../types';

type EmbeddingStatus = 'idle' | 'loading' | 'error';

export function useEmbedding() {
  const [status, setStatus] = useState<EmbeddingStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const cacheRef = useRef<Map<string, number[]>>(new Map());

  async function fetchEmbeddings(
    tokens: Token[],
    settings: AppSettings
  ): Promise<Map<string, number[]>> {
    const { provider, openaiModel, anthropicModel, openaiKey, anthropicKey } = settings;
    const model = provider === 'openai' ? openaiModel : anthropicModel;
    const apiKey = provider === 'openai' ? openaiKey : anthropicKey;

    const uncached = tokens.filter(t => {
      const key = `${provider}:${model}:${t.surfaceForm}`;
      return !cacheRef.current.has(key);
    });

    if (uncached.length === 0) {
      return cacheRef.current;
    }

    setStatus('loading');
    setErrorMessage(null);

    try {
      await Promise.all(
        uncached.map(async (token) => {
          const cacheKey = `${provider}:${model}:${token.surfaceForm}`;
          const vector = await fetchSingle(token.surfaceForm, provider, model, apiKey);
          cacheRef.current.set(cacheKey, vector);
        })
      );
      setStatus('idle');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
      setStatus('error');
      throw err;
    }

    return cacheRef.current;
  }

  function getVector(token: Token, settings: AppSettings): number[] | null {
    const model = settings.provider === 'openai' ? settings.openaiModel : settings.anthropicModel;
    const key = `${settings.provider}:${model}:${token.surfaceForm}`;
    return cacheRef.current.get(key) ?? null;
  }

  return { status, errorMessage, fetchEmbeddings, getVector };
}

async function fetchSingle(
  word: string,
  provider: string,
  model: string,
  apiKey: string
): Promise<number[]> {
  if (provider === 'openai') {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ input: word, model }),
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`OpenAI API error: ${response.status} ${text}`);
    }
    const data = await response.json();
    return data.data[0].embedding as number[];
  } else {
    const response = await fetch('https://api.voyageai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ input: [word], model }),
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Voyage API error: ${response.status} ${text}`);
    }
    const data = await response.json();
    return data.data[0].embedding as number[];
  }
}
