declare module 'tsne-js' {
  interface TSNEOptions {
    dim?: number;
    perplexity?: number;
    earlyExaggeration?: number;
    learningRate?: number;
    nIter?: number;
  }
  export default class TSNE {
    constructor(opts?: TSNEOptions);
    init(opts: { data: number[][]; type: 'dense' }): void;
    run(): void;
    getOutput(): number[][];
  }
}
