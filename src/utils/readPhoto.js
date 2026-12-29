import { ingredientSection } from './scanLabel.js';
import { prepareParagraph } from './labelParagraph.js';

function paragraphCanvas(canvas) {
  const {width,height} = canvas;
  if (width < 160 || height < 100) return null;
  const {data} = canvas.getContext('2d').getImageData(0,0,width,height);
  const gray = new Uint8Array(width*height);
  for (let i=0; i<gray.length; i++) {
    const j = i*4;
    gray[i] = (77*data[j]+150*data[j+1]+29*data[j+2]) >> 8;
  }
  const region = prepareParagraph(gray,width,height);
  if (!region) return null;
  const {out,columns,rows} = region;
  const page = document.createElement('canvas');
  page.width = columns;
  page.height = rows;
  const ctx = page.getContext('2d');
  const image = ctx.createImageData(columns,rows);
  for (let i=0; i<out.length; i++) {
    const j = i*4;
    image.data[j]=image.data[j+1]=image.data[j+2]=out[i];
    image.data[j+3]=255;
  }
  ctx.putImageData(image,0,0);
  return page;
}

function checkJob(signal) {
  if (signal.aborted) throw new DOMException('Okuma iptal edildi.', 'AbortError');
}

function reading(data) {
  const section = ingredientSection(data.text);
  return {...section,raw:data.text.trim(),uncertain:data.confidence<75 || !section.heading};
}


export async function readPhoto(file, canvas, signal, update) {
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type) || file.size > 15 * 1024 * 1024) {
    throw new Error('En fazla 15 MB boyutunda JPG, PNG veya WebP seç.');
  }
  const bitmap = await createImageBitmap(file);
  try {
    checkJob(signal);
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
  checkJob(signal);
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
    checkJob(signal);
    await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK});
    const page = paragraphCanvas(canvas);
    if (page) {
      const {data} = await worker.recognize(page);
      page.width = 0;
      checkJob(signal);
      const candidate = reading(data);
      // A crop without a start AND an end might lose part of the list.
      if (candidate.heading && candidate.bounded && candidate.text.length > 12 && data.confidence >= 45) {
        return candidate;
      }
      update('Fotoğrafın tamamı kontrol ediliyor…');
    }
    const {data} = await worker.recognize(canvas);
    return reading(data);
  } finally {
    signal.removeEventListener('abort', stop);
    stop();
  }
}
