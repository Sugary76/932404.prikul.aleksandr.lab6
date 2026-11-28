const path = require('path');
const express = require('express');
const { calculate, OPS } = require('./public/js/calc-core');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.originalUrl}`);
  next();
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    node: process.version,
    serverTime: new Date().toISOString(),
    operations: OPS
  });
});

app.get('/api/calc', (req, res) => {
  const answer = calculate(req.query);
  res.status(answer.error ? 400 : 200).json(answer);
});

app.get('/api/calc/:op', (req, res) => {
  const answer = calculate({ ...req.query, op: req.params.op });
  res.status(answer.error ? 400 : 200).json(answer);
});

app.get('/', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'about.html'));
});

app.use(express.static(PUBLIC_DIR, {
  index: false,
  extensions: ['html'],
  setHeaders(res, filePath) {
    if (filePath.endsWith('sw.js')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      result: null,
      expression: null,
      error: 'Маршрут не найден'
    });
  }

  res.status(404).send(
    '<!doctype html><meta charset="utf-8"><h1>404</h1><a href="/">На главную</a>'
  );
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    result: null,
    expression: null,
    error: 'Внутренняя ошибка сервера'
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});