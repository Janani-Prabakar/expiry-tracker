declare module 'quagga' {
  const quagga: any;
  export default quagga;
}

declare module 'jsqr' {
  const jsQR: any;
  export default jsQR;
}

declare module 'tesseract.js' {
  export function createWorker(lang?: string): any;
}
