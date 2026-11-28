const $ = (id) => document.getElementById(id);

function updateNet() {
  const net = $('net');
  if (!net) return;

  const online = navigator.onLine;
  net.textContent = online ? 'онлайн' : 'офлайн — работаем из кэша';
  net.className = 'badge ' + (online ? 'ok' : 'warn');
}

window.addEventListener('online', updateNet);
window.addEventListener('offline', updateNet);
updateNet();

const form = $('calc-form');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const params = new URLSearchParams({
      a: $('a').value,
      b: $('b').value,
      op: $('op').value
    });

    const url = '/api/calc?' + params.toString();
    $('url').textContent = url;

    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const data = await res.json();
      const offline = res.headers.get('X-Source') === 'offline';
      render(data, offline);
    } catch (err) {
      render({
        result: null,
        expression: null,
        error: 'Сервер недоступен: ' + err.message
      });
    }
  });
}

function render(data, offline = false) {
  const errBox = $('error');
  const resBox = $('result');
  const exprBox = $('expression');

  if (!resBox) return;

  if (data.error) {
    resBox.textContent = '—';
    exprBox.textContent = data.expression || '';
    errBox.textContent = 'Ошибка: ' + data.error;
    errBox.hidden = false;
  } else {
    resBox.textContent = data.result;
    exprBox.textContent = `${data.expression} = ${data.result}` +
      (offline ? '  (посчитано офлайн в Service Worker)' : '');
    errBox.hidden = true;
  }
}