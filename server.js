const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

const BLOCKED_PATHS = [
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/workspace.code-workspace',
];

app.disable('x-powered-by');

app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  if (
    BLOCKED_PATHS.some((blocked) => reqPath === blocked || reqPath.startsWith(`${blocked}/`))
  ) {
    return res.status(404).sendFile(path.join(ROOT_DIR, '404.html'));
  }
  return next();
});

app.use(
  express.static(ROOT_DIR, {
    extensions: ['html'],
    dotfiles: 'ignore',
    index: 'index.html',
    setHeaders: (res, filePath) => {
      if (/\.(woff2|woff)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  })
);

app.use((_req, res) => {
  res.status(404).sendFile(path.join(ROOT_DIR, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Seiva Atelier server running at http://${HOST}:${PORT}`);
});
