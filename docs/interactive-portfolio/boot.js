// Choose an entry point that also works when the extracted HTML is double-clicked.
(() => {
  const portable = location.protocol === 'file:' || new URLSearchParams(location.search).get('portable') === '1';
  const script = document.createElement('script');
  script.src = portable ? 'portable.js' : 'app.js';
  if (!portable) script.type = 'module';
  script.addEventListener('load', () => {
    const message = document.getElementById('startup-help');
    if (message) message.hidden = true;
  });
  script.addEventListener('error', () => {
    const message = document.getElementById('startup-help') || document.createElement('p');
    message.className = 'startup-help';
    message.hidden = false;
    message.setAttribute('role', 'alert');
    message.textContent = 'The studio scripts could not load. Extract the complete ZIP first, then keep index.html beside boot.js, portable.js and the assets folder.';
    document.body.append(message);
  });
  document.body.append(script);
})();
