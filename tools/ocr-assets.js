import { createReadStream, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const assets = new Map([
  ['worker.min.js', 'tesseract.js/dist/worker.min.js'],
  ['worker.min.js.LICENSE.txt', 'tesseract.js/dist/worker.min.js.LICENSE.txt'],
  ['LICENSE.txt', 'tesseract.js-core/LICENSE'],
  ['tur.traineddata.gz', '@tesseract.js-data/tur/4.0.0_best_int/tur.traineddata.gz'],
  ...['', 'simd-', 'relaxedsimd-'].map(prefix => {
    const name = 'tesseract-core-' + prefix + 'lstm.wasm.js';
    return [name, 'tesseract.js-core/' + name];
  }),
]);

export default function ocrAssets() {
  return {
    name: 'local-turkish-ocr',
    configureServer(server) {
      server.middlewares.use('/ocr', (req, res, next) => {
        const name = req.url.slice(1);
        const path = assets.get(name);
        if (!path) return next();
        res.setHeader('Content-Type', name.endsWith('.js') ? 'text/javascript' :
          name.endsWith('.gz') ? 'application/gzip' : 'text/plain');
        createReadStream(resolve('node_modules', path)).on('error', next).pipe(res);
      });
    },
    generateBundle() {
      for (const [name, path] of assets) {
        this.emitFile({ type: 'asset', fileName: 'ocr/' + name, source: readFileSync(resolve('node_modules', path)) });
      }
    },
  };
}
