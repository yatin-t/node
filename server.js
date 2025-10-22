const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

// Server statistics
const stats = {
  startTime: Date.now(),
  totalRequests: 0,
  endpoints: {},
  visitors: new Set()
};

// ASCII Art Generators
const asciiArt = {
  wave: (width = 60, height = 10) => {
    let result = '';
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const wave = Math.sin((x / 5) + (Date.now() / 500)) * (height / 3) + (height / 2);
        result += Math.abs(y - Math.floor(wave)) < 1 ? '~' : ' ';
      }
      result += '\n';
    }
    return result;
  },
  
  spiral: (size = 20) => {
    const grid = Array(size).fill().map(() => Array(size).fill(' '));
    let x = Math.floor(size / 2), y = Math.floor(size / 2);
    let dx = 0, dy = -1;
    const chars = '●○◆◇■□';
    
    for (let i = 0; i < size * size; i++) {
      if (x >= 0 && x < size && y >= 0 && y < size) {
        grid[y][x] = chars[i % chars.length];
      }
      
      if (x === y || (x < 0 && x === -y) || (x > 0 && x === 1 - y)) {
        [dx, dy] = [-dy, dx];
      }
      x += dx;
      y += dy;
    }
    
    return grid.map(row => row.join('')).join('\n');
  },
  
  matrix: (rows = 15, cols = 40) => {
    let result = '';
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const char = Math.random() > 0.7 ? String.fromCharCode(33 + Math.floor(Math.random() * 94)) : ' ';
        result += char;
      }
      result += '\n';
    }
    return result;
  },
  
  banner: (text) => {
    const chars = {
      'A': ['  A  ', ' A A ', 'AAAAA', 'A   A', 'A   A'],
      'B': ['BBBB ', 'B   B', 'BBBB ', 'B   B', 'BBBB '],
      'C': [' CCC ', 'C   C', 'C    ', 'C   C', ' CCC '],
      'D': ['DDD  ', 'D  D ', 'D   D', 'D  D ', 'DDD  '],
      'E': ['EEEEE', 'E    ', 'EEE  ', 'E    ', 'EEEEE'],
      'H': ['H   H', 'H   H', 'HHHHH', 'H   H', 'H   H'],
      'I': ['IIIII', '  I  ', '  I  ', '  I  ', 'IIIII'],
      'L': ['L    ', 'L    ', 'L    ', 'L    ', 'LLLLL'],
      'N': ['N   N', 'NN  N', 'N N N', 'N  NN', 'N   N'],
      'O': [' OOO ', 'O   O', 'O   O', 'O   O', ' OOO '],
      'S': [' SSSS', 'S    ', ' SSS ', '    S', 'SSSS '],
      'T': ['TTTTT', '  T  ', '  T  ', '  T  ', '  T  '],
      'W': ['W   W', 'W   W', 'W W W', 'WW WW', 'W   W'],
      ' ': ['     ', '     ', '     ', '     ', '     ']
    };
    
    const lines = ['', '', '', '', ''];
    for (const char of text.toUpperCase()) {
      const pattern = chars[char] || chars[' '];
      for (let i = 0; i < 5; i++) {
        lines[i] += pattern[i] + ' ';
      }
    }
    return lines.join('\n');
  }
};

// Utility functions
const getUptime = () => {
  const seconds = Math.floor((Date.now() - stats.startTime) / 1000);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h ${m}m ${s}s`;
};

const generateHTML = (title, content, isPreformatted = false) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Courier New', monospace;
      background: linear-gradient(135deg, #f5f7fa 0%, #e3e9f0 100%);
      color: #2c3e50;
      min-height: 100vh;
      padding: 20px;
    }
    .container {
      max-width: 1000px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 10px;
      padding: 30px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    }
    h1 {
      color: #3498db;
      margin-bottom: 20px;
      text-shadow: 1px 1px 2px rgba(52, 152, 219, 0.15);
    }
    pre {
      background: #fafbfc;
      padding: 20px;
      border-radius: 5px;
      overflow-x: auto;
      line-height: 1.4;
      color: #2c3e50;
      border: 2px solid #dfe6ec;
    }
    .links {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 2px solid #dfe6ec;
    }
    .links a {
      display: inline-block;
      margin: 5px 10px;
      padding: 10px 20px;
      background: #3498db;
      color: #fff;
      text-decoration: none;
      border-radius: 5px;
      font-weight: bold;
      transition: all 0.3s;
    }
    .links a:hover {
      background: #2980b9;
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(52, 152, 219, 0.3);
    }
    .info {
      background: rgba(52, 152, 219, 0.08);
      padding: 15px;
      border-radius: 5px;
      margin: 15px 0;
      border-left: 4px solid #3498db;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>${title}</h1>
    ${isPreformatted ? `<pre>${content}</pre>` : content}
    <div class="links">
      <a href="/">Home</a>
      <a href="/wave">Wave Art</a>
      <a href="/spiral">Spiral Art</a>
      <a href="/matrix">Matrix</a>
      <a href="/banner?text=HELLO">Banner</a>
      <a href="/stats">Stats</a>
      <a href="/api/time">API Time</a>
    </div>
  </div>
</body>
</html>`;
};

// Route handlers
const routes = {
  '/': (req, res) => {
    const welcome = asciiArt.banner('HELLO');
    const content = `${welcome}\n\n🚀 Welcome to the Dynamic ASCII Art Server!\n\nUptime: ${getUptime()}\nTotal Requests: ${stats.totalRequests}\n\nAvailable Endpoints:\n• /wave - Animated wave pattern\n• /spiral - Spiral design\n• /matrix - Matrix-style random characters\n• /banner?text=YOUR_TEXT - Custom ASCII banner\n• /stats - Server statistics\n• /api/time - JSON time response\n• /api/random - Random number generator`;
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(generateHTML('ASCII Art Server', content, true));
  },
  
  '/wave': (req, res) => {
    const art = asciiArt.wave(80, 15);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(generateHTML('Wave Animation', art, true));
  },
  
  '/spiral': (req, res) => {
    const art = asciiArt.spiral(25);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(generateHTML('Spiral Pattern', art, true));
  },
  
  '/matrix': (req, res) => {
    const art = asciiArt.matrix(20, 60);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(generateHTML('Matrix Effect', art, true));
  },
  
  '/banner': (req, res) => {
    const query = url.parse(req.url, true).query;
    const text = query.text || 'NODE';
    const art = asciiArt.banner(text);
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(generateHTML(`Banner: ${text}`, art, true));
  },
  
  '/stats': (req, res) => {
    const endpointStats = Object.entries(stats.endpoints)
      .map(([path, count]) => `${path}: ${count} requests`)
      .join('\n');
    
    const statsContent = `
Server Statistics
==================

Uptime: ${getUptime()}
Total Requests: ${stats.totalRequests}
Unique Visitors: ${stats.visitors.size}
Start Time: ${new Date(stats.startTime).toLocaleString()}

Endpoint Statistics:
${endpointStats || 'No data yet'}
`;
    
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(generateHTML('Server Statistics', statsContent, true));
  },
  
  '/api/time': (req, res) => {
    const data = {
      timestamp: Date.now(),
      datetime: new Date().toISOString(),
      uptime: getUptime(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data, null, 2));
  },
  
  '/api/random': (req, res) => {
    const query = url.parse(req.url, true).query;
    const min = parseInt(query.min) || 1;
    const max = parseInt(query.max) || 100;
    const count = parseInt(query.count) || 1;
    
    const numbers = Array.from({ length: count }, () => 
      Math.floor(Math.random() * (max - min + 1)) + min
    );
    
    const data = {
      numbers,
      min,
      max,
      count,
      sum: numbers.reduce((a, b) => a + b, 0),
      average: numbers.reduce((a, b) => a + b, 0) / numbers.length
    };
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data, null, 2));
  }
};

// Create server
const server = http.createServer((req, res) => {
  stats.totalRequests++;
  
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  
  // Track endpoint usage
  stats.endpoints[pathname] = (stats.endpoints[pathname] || 0) + 1;
  
  // Track visitors (simplified)
  const visitor = req.headers['user-agent'] || 'unknown';
  stats.visitors.add(visitor);
  
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  
  // Route handling
  const handler = routes[pathname];
  if (handler) {
    handler(req, res);
  } else if (pathname.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'API endpoint not found' }));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    const notFound = asciiArt.banner('404');
    res.end(generateHTML('404 Not Found', `${notFound}\n\nPage not found!`, true));
  }
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log(asciiArt.banner('NODE'));
  console.log('='.repeat(50));
  console.log(`🚀 Dynamic ASCII Art Server is running!`);
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`⏰ Started: ${new Date().toLocaleString()}`);
  console.log('='.repeat(50) + '\n');
});
