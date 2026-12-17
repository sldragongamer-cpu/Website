(function () {
  if (document.getElementById('unet-ai-helper')) return;

  var launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.id = 'unet-ai-launcher';
  launcher.className = 'unet-ai-launcher';
  launcher.setAttribute('aria-label', 'Open AI shopping helper');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'unet-ai-helper');
  launcher.innerHTML = '<span class="unet-ai-mascot" aria-hidden="true"><img src="/images/ai-mascot.svg" alt=""></span><span class="unet-ai-callout">Drag to rotate</span>';
  launcher.title = 'Drag the character to rotate it. Click to chat.';

  var panel = document.createElement('section');
  panel.id = 'unet-ai-helper';
  panel.className = 'unet-ai-panel';
  panel.setAttribute('aria-label', 'Unet AI shopping helper');
  panel.hidden = true;
  panel.innerHTML = '<header class="unet-ai-header"><div class="unet-ai-avatar" aria-hidden="true">&#10022;</div><div class="unet-ai-heading"><strong>Unet AI helper</strong><span><i></i> Ready to help you shop</span></div><button type="button" class="unet-ai-close" aria-label="Close AI helper">&times;</button></header>' +
    '<div class="unet-ai-viewer-stage" aria-label="Interactive 3D character viewer"><span class="unet-ai-viewer-hint">Drag to rotate &#8226; Scroll to zoom</span></div>' +
    '<div class="unet-ai-messages" role="log" aria-live="polite" aria-relevant="additions text"><div class="unet-ai-message assistant">Hi! I can help you choose a laptop, find gaming gear, or plan a PC build. What are you looking for?</div></div>' +
    '<div class="unet-ai-suggestions"><button type="button">Help me choose a laptop</button><button type="button">I want to build a PC</button></div>' +
    '<form class="unet-ai-form"><label class="unet-ai-sr" for="unet-ai-input">Message the shopping helper</label><input id="unet-ai-input" name="message" maxlength="900" placeholder="Ask a shopping question..." autocomplete="off" required><button type="submit" aria-label="Send message">&#8594;</button></form>' +
    '<div class="unet-ai-note">When you send a message, it is processed by Together AI. Please don\'t include private information. AI can make mistakes; confirm product details on the store pages.</div>';

  document.body.appendChild(launcher);
  document.body.appendChild(panel);
  var input = panel.querySelector('#unet-ai-input');
  var form = panel.querySelector('.unet-ai-form');
  var messagesView = panel.querySelector('.unet-ai-messages');
  var viewerStage = panel.querySelector('.unet-ai-viewer-stage');
  var mascot3dViewer = null;
  var transcript = [];
  var sending = false;

  function closePanel() {
    if (mascot3dViewer) mascot3dViewer.moveTo(mascot);
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.classList.remove('is-open');
    launcher.focus();
  }
  function appendMessage(text, role, extra) {
    var bubble = document.createElement('div');
    bubble.className = 'unet-ai-message ' + role + (extra ? ' ' + extra : '');
    bubble.textContent = text;
    messagesView.appendChild(bubble);
    messagesView.scrollTop = messagesView.scrollHeight;
    return bubble;
  }
  function isLocalPreview() {
    return window.location.protocol === 'file:' || /^(localhost|127(?:\.\d{1,3}){3}|\[?::1\]?)$/.test(window.location.hostname);
  }
  function postMessage(url, payload) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (response) {
      var contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        var noApi = new Error('No chat API was found at this address.');
        noApi.code = 'NO_JSON_API';
        throw noApi;
      }
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data.error || 'The helper could not answer. Please try again.');
        return data;
      });
    });
  }
  function getReply(payload) {
    if (window.location.protocol === 'file:') {
      return Promise.reject(Object.assign(new Error('Local preview'), { code: 'NO_JSON_API' }));
    }
    return postMessage('/api/assistant', payload).catch(function (error) {
      if (!isLocalPreview() || (error.code !== 'NO_JSON_API' && error.name !== 'TypeError')) throw error;
      var host = window.location.hostname || 'localhost';
      var backendUrl = 'http://' + host + ':5000/api/assistant';
      return postMessage(backendUrl, payload).catch(function (backendError) {
        if (backendError.code === 'NO_JSON_API' || backendError.name === 'TypeError') {
          throw new Error('The local AI service is not running. Start the website backend on port 5000 and set TOGETHER_API_KEY.');
        }
        throw backendError;
      });
    });
  }
  function sendMessage(value) {
    var text = (value || '').trim();
    if (!text || sending) return;
    appendMessage(text, 'user');
    transcript.push({ role: 'user', content: text });
    input.value = '';
    sending = true;
    form.querySelector('button').disabled = true;
    var pending = appendMessage('Thinking...', 'assistant', 'is-typing');
    getReply({ messages: transcript.slice(-6) })
      .then(function (data) {
        pending.textContent = data.reply;
        pending.classList.remove('is-typing');
        transcript.push({ role: 'assistant', content: data.reply });
        if (transcript.length > 6) transcript = transcript.slice(-6);
      })
      .catch(function (error) {
        pending.textContent = error.message || 'I could not connect just now. Please try again.';
        pending.classList.remove('is-typing');
        pending.classList.add('is-error');
      })
      .finally(function () {
        sending = false;
        form.querySelector('button').disabled = false;
        input.focus();
      });
  }

  var mascot = launcher.querySelector('.unet-ai-mascot');
  var suppressMascotClick = false;
  import('/ai-mascot-3d.js').then(function (viewer) {
    mascot3dViewer = viewer.mountMascot3D(mascot, function () {
      suppressMascotClick = true;
      window.setTimeout(function () { suppressMascotClick = false; }, 350);
    });
    if (!panel.hidden) mascot3dViewer.moveTo(viewerStage);
  }).catch(function () {
    mascot.querySelectorAll('canvas').forEach(function (canvas) { canvas.remove(); });
    mascot.classList.remove('has-3d');
    mascot.classList.add('is-2d-fallback');
    viewerStage.hidden = true;
  });
  launcher.addEventListener('click', function () {
    if (suppressMascotClick) { suppressMascotClick = false; return; }
    panel.hidden = !panel.hidden;
    if (mascot3dViewer) mascot3dViewer.moveTo(panel.hidden ? mascot : viewerStage);
    launcher.setAttribute('aria-expanded', String(!panel.hidden));
    launcher.classList.toggle('is-open', !panel.hidden);
    if (!panel.hidden) input.focus();
  });
  panel.querySelector('.unet-ai-close').addEventListener('click', closePanel);
  form.addEventListener('submit', function (event) { event.preventDefault(); sendMessage(input.value); });
  panel.querySelectorAll('.unet-ai-suggestions button').forEach(function (button) {
    button.addEventListener('click', function () { sendMessage(button.textContent); });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  });
}());














