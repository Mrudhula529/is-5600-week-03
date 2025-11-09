// public/chat.js
// append SSE messages to `messages`, send messages via /chat?message=...
new window.EventSource("/sse").onmessage = function(event) {
  // assume chat.html defines an element with id="messages"
  const m = document.createElement('p');
  m.textContent = event.data;
  window.messages.appendChild(m);
};

window.form.addEventListener('submit', function(event) {
  event.preventDefault();

  // encode message
  const msg = encodeURIComponent(window.input.value);
  if (!msg) return;

  // fire-and-forget GET to /chat
  window.fetch(`/chat?message=${msg}`);
  window.input.value = '';
});
