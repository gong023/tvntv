# Token Vector Visualizer - To Ve or Not To Ve

## 概要
日本語フレーズを形態素解析で単語に分割し、各単語のEmbeddingベクトルを取得して2次元空間にプロットするWebアプリ。
複数のフレーズを蓄積することで、単語間の意味的な距離・布置が星図のように可視化される。

## 技術スタック
- **フロントエンド**: React + TypeScript + Vite
- **可視化**: Plotly.js（インタラクティブな2Dプロット）
- **次元削減**: umap-js（UMAP）、tsne-js（t-SNE）をクライアントサイドで実行
- **形態素解析**: kuromoji.js（ブラウザで動作する日本語形態素解析器）
- **Embedding API**: OpenAI / Anthropic（ユーザーが切り替え可能）

## ディレクトリ構成
```
/
├── src/
│   ├── App.tsx
│   ├── components/
│   │   ├── PhraseInput.tsx       # フレーズ入力UI
│   │   ├── TokenList.tsx         # 解析済みトークン一覧
│   │   ├── VectorPlot.tsx        # 2Dプロット表示
│   │   └── SettingsPanel.tsx     # API・モデル・次元削減手法の切り替え
│   ├── hooks/
│   │   ├── useKuromoji.ts        # 形態素解析
│   │   ├── useEmbedding.ts       # Embedding API呼び出し
│   │   └── useDimensionReduce.ts # t-SNE / UMAP
│   └── types.ts
├── package.json
└── CLAUDE.md
```

## 主要機能

### フレーズ入力
- テキストエリアに日本語フレーズを入力して追加
- 追加されたフレーズはリスト表示され、個別に削除可能
- フレーズごとに色を割り当て、プロット上でどの単語がどのフレーズ由来かわかるようにする

### 形態素解析
- kuromoji.jsで入力フレーズを単語単位に分割
- 品詞情報も保持（名詞・動詞・形容詞・助詞など）
- 助詞・助動詞など機能語はプロットから除外するオプションを設ける

### Embedding取得
- 各単語を個別にEmbedding APIに投げてベクトルを取得
- 取得済みの単語はキャッシュして再リクエストを避ける

### API切り替え（SettingsPanel）
| 設定項目 | 選択肢 |
|----------|--------|
| APIプロバイダー | OpenAI / Anthropic |
| OpenAIモデル | text-embedding-3-small / text-embedding-3-large / text-embedding-ada-002 |
| Anthropicモデル | voyage-3 / voyage-3-lite（Anthropic Embedding） |
| 次元削減手法 | t-SNE / UMAP |
| APIキー入力 | OpenAI / Anthropic それぞれ |

※ APIキーはlocalStorageに保存（セッションをまたいで保持）

### 2Dプロット
- Plotly.jsでインタラクティブに表示
- 各点にホバーすると単語・元フレーズ・品詞が表示される
- フレーズごとに色分け、単語ラベルを点の近くに表示
- ズーム・パン対応

## Embedding APIの呼び出し方

### OpenAI
```typescript
const response = await fetch("https://api.openai.com/v1/embeddings", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`,
  },
  body: JSON.stringify({
    input: word,
    model: selectedModel, // e.g. "text-embedding-3-small"
  }),
});
const data = await response.json();
const vector = data.data[0].embedding; // number[]
```

### Anthropic（Voyage）
```typescript
const response = await fetch("https://api.voyageai.com/v1/embeddings", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`,
  },
  body: JSON.stringify({
    input: [word],
    model: selectedModel, // e.g. "voyage-3"
  }),
});
const data = await response.json();
const vector = data.data[0].embedding; // number[]
```

## 次元削減

### t-SNE（tsne-js）
```typescript
import TSNE from "tsne-js";
const tsne = new TSNE({ dim: 2, perplexity: 10, earlyExaggeration: 4.0, learningRate: 100.0, nIter: 1000 });
tsne.init({ data: vectors, type: "dense" });
tsne.run();
const result = tsne.getOutput(); // number[][]
```

### UMAP（umap-js）
```typescript
import { UMAP } from "umap-js";
const umap = new UMAP({ nComponents: 2, nNeighbors: 5, minDist: 0.1 });
const result = await umap.fitAsync(vectors); // number[][]
```

※ 単語数が少ない（<5）場合はt-SNE/UMAPが不安定になるため、単語数が少ないうちはPCA fallbackを使うか警告を表示する。

## UX上の注意点
- Embedding取得中はローディング表示
- 単語が増えるたびに次元削減を再計算してプロットを更新
- t-SNEとUMAPを切り替えたときも即座に再計算
- APIキー未入力の場合はSettingsPanelを開くよう促す
