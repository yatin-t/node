# Dynamic ASCII Art Server 🎨

A unique Node.js web server that generates dynamic ASCII art patterns, displays real-time server statistics, and provides interactive API endpoints.

## Features ✨

- **ASCII Art Generators**: Wave, Spiral, Matrix, and Banner patterns
- **Real-time Statistics**: Track requests, uptime, and visitor counts
- **RESTful API Endpoints**: Get time info and generate random numbers
- **Beautiful UI**: Gradient backgrounds with retro terminal styling
- **Zero Dependencies**: Built with pure Node.js

## Installation 🚀

```bash
npm install
```

## Usage 📦

Start the server:

```bash
npm start
```

The server will start on `http://localhost:3000`

## Available Routes 🛣️

### Web Pages
- **`/`** - Home page with welcome banner
- **`/wave`** - Animated wave pattern
- **`/spiral`** - Spiral design pattern
- **`/matrix`** - Matrix-style random characters
- **`/banner?text=YOUR_TEXT`** - Custom ASCII banner (e.g., `/banner?text=HELLO`)
- **`/stats`** - Server statistics and analytics

### API Endpoints
- **`/api/time`** - Returns current time and server uptime in JSON
- **`/api/random?min=1&max=100&count=5`** - Generate random numbers
  - Query params: `min`, `max`, `count`
  - Returns array of random numbers with statistics

## Examples 💡

### Get Server Time
```bash
curl http://localhost:3000/api/time
```

### Generate Random Numbers
```bash
curl http://localhost:3000/api/random?min=1&max=50&count=10
```

### Create Custom Banner
Visit: `http://localhost:3000/banner?text=AWESOME`

## Technology Stack 🔧

- **Runtime**: Node.js
- **Modules**: http, url, fs, path (built-in)
- **Styling**: CSS3 with gradients and animations

## Features in Detail 📋

### ASCII Art Generators
1. **Wave**: Sine wave animation using mathematical calculations
2. **Spiral**: Geometric spiral pattern with rotating direction
3. **Matrix**: Random character generation
4. **Banner**: Large letter rendering for custom text

### Statistics Tracking
- Total request count
- Individual endpoint usage
- Server uptime calculation
- Unique visitor tracking

## License 📄

ISC
