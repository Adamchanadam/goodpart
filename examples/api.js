const el = document.querySelector('good-part'), log = document.querySelector('#log');
document.querySelector('#browse').onclick = () => el.go('browse');
document.querySelector('#play').onclick = () => el.go('play', 20);
for (const name of ['layer', 'play', 'pause', 'ended', 'error']) {
  el.addEventListener('gp-' + name, e => {
    const li = document.createElement('li');
    li.textContent = `gp-${name}  ${e.detail.layer}  ${e.detail.time.toFixed(1)}s`;
    log.append(li);
  });
}
