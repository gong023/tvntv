export type ApiProvider = 'openai' | 'anthropic';

export type OpenAIModel =
  | 'text-embedding-3-small'
  | 'text-embedding-3-large'
  | 'text-embedding-ada-002';

export type AnthropicModel = 'voyage-3' | 'voyage-3-lite';

export type DimReduceMethod = 'tsne' | 'umap' | 'pca';

export interface AppSettings {
  provider: ApiProvider;
  openaiModel: OpenAIModel;
  anthropicModel: AnthropicModel;
  openaiKey: string;
  anthropicKey: string;
  dimMethod: DimReduceMethod;
  excludeFunctionWords: boolean;
}

export interface Phrase {
  id: string;
  text: string;
  color: string;
}

export interface Token {
  id: string;
  phraseId: string;
  surfaceForm: string;
  pos: string;
  reading: string;
  vector: number[] | null;
  isFunctionWord: boolean;
}

export interface PlotPoint {
  tokenId: string;
  surfaceForm: string;
  phraseText: string;
  pos: string;
  color: string;
  x: number;
  y: number;
}

export const FUNCTION_WORD_POS = new Set([
  '助詞',
  '助動詞',
  '記号',
  '感動詞',
  '補助記号',
]);

export const PHRASE_COLORS = [
  '#e41a1c',
  '#377eb8',
  '#4daf4a',
  '#984ea3',
  '#ff7f00',
  '#a65628',
  '#f781bf',
  '#999999',
];
