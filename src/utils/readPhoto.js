import { extractIngredients } from './scanLabel.js';

export async function readPhoto(file, canvas, signal, update) {
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type) || file.size > 15 * 1024 * 1024) {
    throw new Error('En fazla 15 MB boyutunda JPG, PNG veya WebP seç.');
  }
  const bitmap = await createImageBitmap(file);
  try {
    signal.throwIfAborted();
    const ratio = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }
  update('Türkçe okuyucu hazırlanıyor…');
  const {createWorker, PSM} = await import('tesseract.js');
  signal.throwIfAborted();
  const base = location.origin + '/ocr';
  let worker;
  const stop = () => { worker?.terminate(); worker = null; };
  signal.addEventListener('abort', stop, {once:true});
  try {
    worker = await createWorker('tur', 1, {
      workerPath:base + '/worker.min.js', corePath:base, langPath:base,
      workerBlobURL:false,
      logger: ({status, progress}) => {
        if (!signal.aborted && status === 'recognizing text') update('Metin okunuyor · %' + Math.round(progress * 100));
      },
      errorHandler: () => {}, // Job failures are caught by the caller.
    });
    signal.throwIfAborted();
    await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK});
    const {data} = await worker.recognize(canvas);
    return {text:extractIngredients(data.text), uncertain:data.confidence < 70};
  } finally {
    signal.removeEventListener('abort', stop);
    stop();
  }
}
