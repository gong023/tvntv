import type { AppSettings, ApiProvider, OpenAIModel, AnthropicModel, DimReduceMethod } from '../types';

interface Props {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
  open: boolean;
  onToggle: () => void;
}

export function SettingsPanel({ settings, onChange, open, onToggle }: Props) {
  function update<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    const next = { ...settings, [key]: value };
    onChange(next);
    // Persist keys to localStorage
    if (key === 'openaiKey') localStorage.setItem('tvntv_openai_key', value as string);
    if (key === 'anthropicKey') localStorage.setItem('tvntv_anthropic_key', value as string);
  }

  return (
    <div style={{ border: '1px solid #ccc', borderRadius: 8, marginBottom: 16 }}>
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          padding: '10px 16px',
          background: '#f5f5f5',
          border: 'none',
          borderRadius: 8,
          cursor: 'pointer',
          textAlign: 'left',
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        ⚙️ Settings {open ? '▲' : '▼'}
      </button>

      {open && (
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontWeight: 600 }}>API Provider</label>
            <div style={{ display: 'flex', gap: 16, marginTop: 4 }}>
              {(['openai', 'anthropic'] as ApiProvider[]).map(p => (
                <label key={p} style={{ cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="provider"
                    value={p}
                    checked={settings.provider === p}
                    onChange={() => update('provider', p)}
                  />{' '}
                  {p === 'openai' ? 'OpenAI' : 'Anthropic (Voyage)'}
                </label>
              ))}
            </div>
          </div>

          {settings.provider === 'openai' && (
            <>
              <div>
                <label style={{ fontWeight: 600 }}>OpenAI API Key</label>
                <input
                  type="password"
                  value={settings.openaiKey}
                  onChange={e => update('openaiKey', e.target.value)}
                  placeholder="sk-..."
                  style={{ display: 'block', width: '100%', marginTop: 4, padding: '6px 8px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontWeight: 600 }}>OpenAI Model</label>
                <select
                  value={settings.openaiModel}
                  onChange={e => update('openaiModel', e.target.value as OpenAIModel)}
                  style={{ display: 'block', marginTop: 4, padding: '6px 8px' }}
                >
                  <option value="text-embedding-3-small">text-embedding-3-small</option>
                  <option value="text-embedding-3-large">text-embedding-3-large</option>
                  <option value="text-embedding-ada-002">text-embedding-ada-002</option>
                </select>
              </div>
            </>
          )}

          {settings.provider === 'anthropic' && (
            <>
              <div>
                <label style={{ fontWeight: 600 }}>Anthropic API Key</label>
                <input
                  type="password"
                  value={settings.anthropicKey}
                  onChange={e => update('anthropicKey', e.target.value)}
                  placeholder="pa-..."
                  style={{ display: 'block', width: '100%', marginTop: 4, padding: '6px 8px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontWeight: 600 }}>Anthropic Model</label>
                <select
                  value={settings.anthropicModel}
                  onChange={e => update('anthropicModel', e.target.value as AnthropicModel)}
                  style={{ display: 'block', marginTop: 4, padding: '6px 8px' }}
                >
                  <option value="voyage-3">voyage-3</option>
                  <option value="voyage-3-lite">voyage-3-lite</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label style={{ fontWeight: 600 }}>Dimension Reduction</label>
            <select
              value={settings.dimMethod}
              onChange={e => update('dimMethod', e.target.value as DimReduceMethod)}
              style={{ display: 'block', marginTop: 4, padding: '6px 8px' }}
            >
              <option value="tsne">t-SNE</option>
              <option value="umap">UMAP</option>
              <option value="pca">PCA</option>
            </select>
          </div>

          <div>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.excludeFunctionWords}
                onChange={e => update('excludeFunctionWords', e.target.checked)}
              />{' '}
              助詞・助動詞・記号を除外
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
