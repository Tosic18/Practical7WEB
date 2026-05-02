const http = require('http');
const fs = require('fs/promises');

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/error-handling') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        // Очищаємо тіло запиту від невидимих та керуючих символів перед парсингом
        const cleanedBody = body.replace(/[\u0000-\u001F\u007F-\u009F\uFEFF]/g, '').trim();
        const filePaths = JSON.parse(cleanedBody);

        if (!Array.isArray(filePaths)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Input should be an array' }));
        }

        const readPromises = filePaths.map(async (path) => {
          try {
            const content = await fs.readFile(path, 'utf8');
            return { status: 'fulfilled', value: content.replace(/[\u0000-\u001F\u007F-\u009F\uFEFF]/g, '').trim() };
          } catch (error) {
            return { status: 'rejected', reason: error.message };
          }
        });

        const results = await Promise.all(readPromises);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(results));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Malformed JSON' }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

const PORT = process.argv[2] || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Error-handling server running on port ${PORT}`);
});