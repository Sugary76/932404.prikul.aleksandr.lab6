
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CalcCore = factory();
  }
})(typeof self !== 'undefined' ? self : globalThis, function () {

  const OPS = ['+', '-', '*', '/'];     // разрешённые операции

  function parseNumber(raw) {
    if (typeof raw !== 'string') return NaN;
    const s = raw.trim().replace(',', '.');     // допускаем запятую как разделитель
    if (s === '') return NaN;
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;        // отсекаем NaN и Infinity
  }

  function normalizeOp(raw) {
    if (typeof raw !== 'string') return '';
    return raw === ' ' ? '+' : raw.trim();
  }

  function calculate(query) {
    const q = query || {};
    const fail = (error, expression = null) => ({ result: null, expression, error });

    const missing = ['a', 'b', 'op'].filter((k) => q[k] === undefined || q[k] === '');
    if (missing.length) return fail('Не переданы параметры: ' + missing.join(', '));

    const a = parseNumber(q.a);
    const b = parseNumber(q.b);
    const op = normalizeOp(q.op);

    if (Number.isNaN(a)) return fail('Параметр "a" должен быть числом');
    if (Number.isNaN(b)) return fail('Параметр "b" должен быть числом');
    if (!OPS.includes(op)) {
      return fail(`Неизвестная операция "${op}". Разрешено: +, -, *, /`);
    }

    const expression = `${a}${op}${b}`;
    if (op === '/' && b === 0) return fail('Деление на ноль запрещено', expression);

    let result;
    switch (op) {
      case '+': result = a + b; break;
      case '-': result = a - b; break;
      case '*': result = a * b; break;
      case '/': result = a / b; break;
    }
    if (!Number.isFinite(result)) return fail('Результат вне допустимого диапазона', expression);

    if (!Number.isInteger(result)) result = Number(result.toPrecision(12));

    return { result, expression, error: null };
  }

  return { OPS, calculate };
});