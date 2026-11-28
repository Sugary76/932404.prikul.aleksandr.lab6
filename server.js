const express = require('express');
const { calculate, OPS } = require('./public/js/calc-core');

const app = express();
const PORT = process.env.PORT || 3000;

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

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});