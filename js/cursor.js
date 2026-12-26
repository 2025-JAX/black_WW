export function initCustomCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cursor = document.getElementById('custom-cursor');
  if (!cursor) return;

  document.body.classList.add('has-custom-cursor');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.classList.add('is-visible');
  });

  window.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
  });

  function render() {
    curX += (mouseX - curX) * 0.18;
    curY += (mouseY - curY) * 0.18;
    cursor.style.left = `${curX}px`;
    cursor.style.top = `${curY}px`;
    requestAnimationFrame(render);
  }
  render();

  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('a, button, [data-cursor]');
    if (!target) {
      cursor.classList.remove('is-hover', 'is-view');
      cursor.textContent = '';
      return;
    }
    const mode = target.getAttribute('data-cursor');
    if (mode === 'view') {
      cursor.classList.add('is-view');
      cursor.textContent = 'VIEW';
    } else {
      cursor.classList.add('is-hover');
      cursor.textContent = '';
    }
  });

  // Magnetic buttons
  document.querySelectorAll('.btn-magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
}
