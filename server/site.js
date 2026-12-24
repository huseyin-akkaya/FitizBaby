import express from 'express';
import { accessSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Mount after the API's own 404 handler. Only the Vite build is public.
export function mountSite(app) {
  const directory = fileURLToPath(new URL('../dist/', import.meta.url));
  const index = join(directory, 'index.html');
  accessSync(index);
  app.use(express.static(directory, { index: false, redirect: false }));
  app.get('/{*path}', (req, res, next) => {
    if (!req.accepts('html') || req.path.includes('.')) return next();
    res.set('Cache-Control', 'no-cache').sendFile(index);
  });
}
