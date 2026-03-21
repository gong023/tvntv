import { useState, useCallback } from 'react';
import type { AppSettings, Phrase, Token } from './types';
import { FUNCTION_WORD_POS, PHRASE_COLORS } from './types';
import { useKuromoji } from './hooks/useKuromoji';
import { useEmbedding } from './hooks/useEmbedding';
import { useDimensionReduce } from './hooks/useDimensionReduce';
import { SettingsPanel } from './components/SettingsPanel';
import { PhraseInput } from './components/PhraseInput';
import { TokenList } from './components/TokenList';
import { VectorPlot } from './components/VectorPlot';

function loadSettings(): AppSettings {
  return {
    provider: 'openai',
    openaiModel: 'text-embedding-3-small',
    anthropicModel: 'voyage-3',
    openaiKey: localStorage.getItem('tvntv_openai_key') ?? '',
    anthropicKey: localStorage.getItem('tvntv_anthropic_key') ?? '',
    dimMethod: 'tsne',
    excludeFunctionWords: false,
  };
}

let idCounter = 0;
function uid() {
  return `id-${++idCounter}-${Date.now()}`;
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);

  const { status: kuromojiStatus, tokenize } = useKuromoji();
  const { fetchEmbeddings, getVector } = useEmbedding();
  const { points, isReducing } = useDimensionReduce(tokens, phrases, settings);

  const apiKey = settings.provider === 'openai' ? settings.openaiKey : settings.anthropicKey;
  const missingKey = !apiKey;

  const handleAddPhrase = useCallback(
    async (text: string) => {
      if (missingKey) {
        setSettingsOpen(true);
        return;
      }

      const color = PHRASE_COLORS[phrases.length % PHRASE_COLORS.length];
      const phraseId = uid();
      const phrase: Phrase = { id: phraseId, text, color };

      const kuroTokens = tokenize(text);
      const newTokens: Token[] = kuroTokens.map(kt => ({
        id: uid(),
        phraseId,
        surfaceForm: kt.surface_form,
        pos: kt.pos,
        reading: kt.reading ?? kt.surface_form,
        vector: null,
        isFunctionWord: FUNCTION_WORD_POS.has(kt.pos),
      }));

      setPhrases(prev => [...prev, phrase]);
      setTokens(prev => [...prev, ...newTokens]);

      try {
        await fetchEmbeddings(newTokens, settings);
        setTokens(prev =>
          prev.map(t => {
            if (!newTokens.find(nt => nt.id === t.id)) return t;
            const vec = getVector(t, settings);
            return vec ? { ...t, vector: vec } : t;
          })
        );
      } catch (err) {
        console.error('Embedding fetch failed:', err);
      }
    },
    [phrases, settings, tokenize, fetchEmbeddings, getVector, missingKey]
  );

  const handleDeletePhrase = useCallback((phraseId: string) => {
    setPhrases(prev => prev.filter(p => p.id !== phraseId));
    setTokens(prev => prev.filter(t => t.phraseId !== phraseId));
  }, []);

  return (
    <div
      style={{
        maxWidth: 960,
        margin: '0 auto',
        padding: '24px 16px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <h1 style={{ margin: '0 0 4px', fontSize: 24 }}>
        Token Vector Visualizer
      </h1>
      <p style={{ margin: '0 0 20px', color: '#666', fontSize: 14 }}>
        To Ve or Not To Ve — 日本語フレーズの単語を2次元空間にプロット
      </p>

      {missingKey && (
        <div
          style={{
            padding: '10px 16px',
            background: '#fff3cd',
            border: '1px solid #ffc107',
            borderRadius: 6,
            marginBottom: 16,
            fontSize: 14,
          }}
        >
          ⚠️ APIキーが未設定です。設定パネルを開いてAPIキーを入力してください。
          <button
            onClick={() => setSettingsOpen(true)}
            style={{
              marginLeft: 12,
              padding: '2px 10px',
              background: '#ffc107',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            設定を開く
          </button>
        </div>
      )}

      <SettingsPanel
        settings={settings}
        onChange={setSettings}
        open={settingsOpen}
        onToggle={() => setSettingsOpen(o => !o)}
      />

      <PhraseInput kuromojiStatus={kuromojiStatus} onAdd={handleAddPhrase} />

      <TokenList
        phrases={phrases}
        tokens={tokens}
        onDeletePhrase={handleDeletePhrase}
      />

      <VectorPlot points={points} phrases={phrases} isReducing={isReducing} />
    </div>
  );
}
