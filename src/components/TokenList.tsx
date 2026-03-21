import type { Phrase, Token } from '../types';

interface Props {
  phrases: Phrase[];
  tokens: Token[];
  onDeletePhrase: (phraseId: string) => void;
}

export function TokenList({ phrases, tokens, onDeletePhrase }: Props) {
  if (phrases.length === 0) {
    return (
      <div style={{ color: '#888', fontSize: 13, marginBottom: 16 }}>
        フレーズをまだ追加していません
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 16 }}>
      {phrases.map(phrase => {
        const phraseTokens = tokens.filter(t => t.phraseId === phrase.id);
        return (
          <div
            key={phrase.id}
            style={{
              marginBottom: 12,
              padding: 12,
              border: `2px solid ${phrase.color}`,
              borderRadius: 8,
              background: `${phrase.color}10`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span
                style={{
                  display: 'inline-block',
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: phrase.color,
                  flexShrink: 0,
                }}
              />
              <span style={{ fontWeight: 600, flex: 1 }}>{phrase.text}</span>
              <button
                onClick={() => onDeletePhrase(phrase.id)}
                style={{
                  background: 'none',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  cursor: 'pointer',
                  padding: '2px 8px',
                  fontSize: 12,
                  color: '#666',
                }}
              >
                削除
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {phraseTokens.map(token => (
                <span
                  key={token.id}
                  title={`品詞: ${token.pos}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3px 8px',
                    borderRadius: 12,
                    background: token.isFunctionWord ? '#f5f5f5' : phrase.color + '30',
                    border: `1px solid ${token.isFunctionWord ? '#ddd' : phrase.color + '80'}`,
                    fontSize: 13,
                    color: token.isFunctionWord ? '#888' : '#333',
                  }}
                >
                  {token.surfaceForm}
                  <span style={{ fontSize: 10, color: '#888' }}>{token.pos}</span>
                  {token.vector === null ? (
                    <span
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        border: '2px solid #aaa',
                        borderTopColor: 'transparent',
                        animation: 'spin 0.8s linear infinite',
                      }}
                    />
                  ) : (
                    <span style={{ color: 'green', fontSize: 10 }}>✓</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
