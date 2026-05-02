const http = require('http');
const fs = require('fs/promises');

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/parallel') {
    try {
      const readClean = async (path) => {
        const data = await fs.readFile(path, 'utf8');
        return data.replace(/[\u0000-\u001F\u007F-\u009F\uFEFF]/g, '').trim();
      };

      const [a, b, c] = await Promise.all([
        readClean('a.txt'),
        readClean('b.txt'),
        readClean('c.txt'),
      ]);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ combined: a + b + c }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

const PORT = process.argv[2] || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Parallel server running on port ${PORT}`);
});