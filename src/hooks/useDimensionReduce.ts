import { useEffect, useState } from 'react';
import TSNE from 'tsne-js';
import { UMAP } from 'umap-js';
import type { AppSettings, DimReduceMethod, PlotPoint, Phrase, Token } from '../types';

function pca2d(vectors: number[][]): number[][] {
  const n = vectors.length;
  const dim = vectors[0].length;

  // Compute mean
  const mean = new Array(dim).fill(0);
  for (const v of vectors) {
    for (let i = 0; i < dim; i++) mean[i] += v[i] / n;
  }

  // Center
  const centered = vectors.map(v => v.map((x, i) => x - mean[i]));

  // Power iteration for top 2 components
  function powerIterate(data: number[][], exclude?: number[]): number[] {
    let vec = new Array(dim).fill(0).map(() => Math.random() - 0.5);
    for (let iter = 0; iter < 100; iter++) {
      const proj = data.map(row => row.reduce((s, x, i) => s + x * vec[i], 0));
      const newVec = new Array(dim).fill(0);
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < dim; i++) newVec[i] += proj[j] * data[j][i];
      }
      if (exclude) {
        const dot = newVec.reduce((s, x, i) => s + x * exclude[i], 0);
        for (let i = 0; i < dim; i++) newVec[i] -= dot * exclude[i];
      }
      const norm = Math.sqrt(newVec.reduce((s, x) => s + x * x, 0));
      if (norm < 1e-10) break;
      for (let i = 0; i < dim; i++) vec[i] = newVec[i] / norm;
    }
    return vec;
  }

  const pc1 = powerIterate(centered);
  const pc2 = powerIterate(centered, pc1);

  return centered.map(row => [
    row.reduce((s, x, i) => s + x * pc1[i], 0),
    row.reduce((s, x, i) => s + x * pc2[i], 0),
  ]);
}

export function useDimensionReduce(
  tokens: Token[],
  phrases: Phrase[],
  settings: AppSettings
) {
  const [points, setPoints] = useState<PlotPoint[]>([]);
  const [isReducing, setIsReducing] = useState(false);

  const activeTokens = tokens.filter(t => {
    if (settings.excludeFunctionWords && t.isFunctionWord) return false;
    return t.vector !== null;
  });

  const method: DimReduceMethod = settings.dimMethod;

  useEffect(() => {
    if (activeTokens.length === 0) {
      setPoints([]);
      return;
    }

    let cancelled = false;

    async function reduce() {
      setIsReducing(true);
      const vectors = activeTokens.map(t => t.vector!);
      const n = vectors.length;

      let coords: number[][];

      try {
        if (n < 5 || method === 'pca') {
          coords = pca2d(vectors);
        } else if (method === 'tsne') {
          const perplexity = Math.min(10, n - 1);
          const tsne = new TSNE({
            dim: 2,
            perplexity,
            earlyExaggeration: 4.0,
            learningRate: 100.0,
            nIter: 1000,
          });
          tsne.init({ data: vectors, type: 'dense' });
          tsne.run();
          coords = tsne.getOutput();
        } else {
          const nNeighbors = Math.min(5, n - 1);
          const umap = new UMAP({ nComponents: 2, nNeighbors, minDist: 0.1 });
          coords = await umap.fitAsync(vectors);
        }
      } catch (err) {
        console.error('Dimension reduction error:', err);
        coords = pca2d(vectors);
      }

      if (cancelled) return;

      const phraseMap = new Map(phrases.map(p => [p.id, p]));
      const newPoints: PlotPoint[] = activeTokens.map((token, i) => {
        const phrase = phraseMap.get(token.phraseId);
        return {
          tokenId: token.id,
          surfaceForm: token.surfaceForm,
          phraseText: phrase?.text ?? '',
          pos: token.pos,
          color: phrase?.color ?? '#999999',
          x: coords[i][0],
          y: coords[i][1],
        };
      });

      setPoints(newPoints);
      setIsReducing(false);
    }

    reduce();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTokens.map(t => t.id + (t.vector ? 'v' : '')).join(','), method, settings.excludeFunctionWords]);

  return { points, isReducing };
}
