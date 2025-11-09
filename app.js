// app.js
const express = require('express');
const path = require('path');
const EventEmitter = require('events');

const port = process.env.PORT || 3000;
const app = express();
const chatEmitter = new EventEmitter();

// ---------- listener functions ----------

/**
 * Responds with plain text
 */
function respondText(req, res) {
  res.setHeader('Content-Type', 'text/plain');
  res.end('hi');
}

/**
 * Responds with JSON (use express helper)
 */
function respondJson(req, res) {
  res.json({
    text: 'hi',
    numbers: [1, 2, 3],
  });
}

/**
 * Responds with a 404 not found
 */
function respondNotFound(req, res) {
  res.status(404).type('text').send('Not Found');
}

/**
 * Responds with the input string in various formats
 */
function respondEcho(req, res) {
  const input = req.query.input || '';

  res.json({
    normal: input,
    shouty: input.toUpperCase(),
    charCount: input.length,
    backwards: input.split('').reverse().join(''),
  });
}

/**
 * Serves up the chat.html file
 */
function chatApp(req, res) {
  res.sendFile(path.join(__dirname, 'chat.html'));
}

/**
 * Responds to /chat by broadcasting message (via EventEmitter)
 */
function respondChat(req, res) {
  const message = req.query.message || '';
  // For safety, ignore empty messages
  if (message) {
    chatEmitter.emit('message', message);
  }
  res.end();
}

/**
 * Server-Sent Events endpoint for streaming messages
 */
function respondSSE(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    // optional: prevent buffering/proxy buffering
    'Cache-Control': 'no-cache, no-transform',
  });

  const onMessage = (message) => {
    // data: <message>\n\n
    res.write(`data: ${message}\n\n`);
  };

  chatEmitter.on('message', onMessage);

  req.on('close', () => {
    chatEmitter.off('message', onMessage);
  });
}

// ---------- app config & routes ----------
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', chatApp);        // serve chat UI (chat.html)
app.get('/json', respondJson);
app.get('/echo', respondEcho);
app.get('/chat', respondChat);
app.get('/sse', respondSSE);

// fallback 404
app.use((req, res) => {
  respondNotFound(req, res);
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
