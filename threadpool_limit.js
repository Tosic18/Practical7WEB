const http = require('http');
const crypto = require('crypto');
const util = require('util');

const pbkdf2 = util.promisify(crypto.pbkdf2);

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/threadpool-limit') {
    const startTime = Date.now();
    const tasksCount = 8;
    const tasks = [];

    // Запускаємо 8 завдань паралельно
    for (let i = 0; i < tasksCount; i++) {
      tasks.push(pbkdf2('secret', 'salt', 100000, 64, 'sha512'));
    }

    // Чекаємо завершення всіх завдань
    await Promise.all(tasks);

    const durationMs = Date.now() - startTime;

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        tasks: tasksCount,
        durationMs,
      })
    );
    return;
  }

  // Обробка невідомих маршрутів (повертаємо Not Found)
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

const PORT = process.argv[2] || 3000;

server.listen(PORT, () => {
  console.log(`🚀 Сервер запущено на http://localhost:${PORT}`);
});