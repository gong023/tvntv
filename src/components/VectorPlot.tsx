import Plot from 'react-plotly.js';
import type { Phrase, PlotPoint } from '../types';

interface Props {
  points: PlotPoint[];
  phrases: Phrase[];
  isReducing: boolean;
}

export function VectorPlot({ points, phrases, isReducing }: Props) {
  if (points.length === 0 && !isReducing) {
    return (
      <div
        style={{
          height: 400,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px dashed #ccc',
          borderRadius: 8,
          color: '#888',
          fontSize: 14,
        }}
      >
        フレーズを追加するとここにプロットが表示されます
      </div>
    );
  }

  // Group points by phrase
  const phraseTraces = phrases.map(phrase => {
    const phrasePoints = points.filter(p => p.color === phrase.color);
    return {
      type: 'scatter' as const,
      mode: 'text+markers' as const,
      name: phrase.text,
      x: phrasePoints.map(p => p.x),
      y: phrasePoints.map(p => p.y),
      text: phrasePoints.map(p => p.surfaceForm),
      textposition: 'top center' as const,
      marker: {
        color: phrase.color,
        size: 10,
        opacity: 0.85,
      },
      hovertemplate: phrasePoints.map(
        p => `<b>${p.surfaceForm}</b><br>フレーズ: ${p.phraseText}<br>品詞: ${p.pos}<extra></extra>`
      ),
    };
  });

  return (
    <div style={{ position: 'relative' }}>
      <Plot
        data={phraseTraces}
        layout={{
          autosize: true,
          height: 500,
          margin: { t: 30, r: 30, b: 40, l: 40 },
          hovermode: 'closest',
          legend: { orientation: 'h', y: -0.15 },
          xaxis: { zeroline: false },
          yaxis: { zeroline: false },
        }}
        config={{ responsive: true, displayModeBar: true }}
        style={{ width: '100%' }}
        useResizeHandler
      />
      {isReducing && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(255,255,255,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
            color: '#555',
            borderRadius: 8,
          }}
        >
          ⏳ 次元削減計算中...
        </div>
      )}
    </div>
  );
}
