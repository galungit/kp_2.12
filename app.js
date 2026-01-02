async function loadMenu() {
  try {
    const res = await fetch('./api/menu.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);

    const menu = await res.json();

    const old = document.getElementById('menu');
    if (old) old.remove();

    const box = document.createElement('div');
    box.id = 'menu';
    box.style.marginTop = '20px';

    const title = document.createElement('h3');
    title.textContent = 'Меню';
    title.style.marginBottom = '10px';
    box.appendChild(title);

    const ul = document.createElement('ul');
    ul.style.listStyle = 'none';
    ul.style.padding = '0';

    menu.forEach(item => {
      const li = document.createElement('li');
      li.textContent = `${item.name} — ${item.price} ₴`;
      li.style.padding = '8px';
      li.style.background = '#fff';
      li.style.borderRadius = '10px';
      li.style.marginBottom = '8px';
      ul.appendChild(li);
    });

    box.appendChild(ul);

    const main = document.querySelector('main');
    if (main) main.appendChild(box);
  } catch (e) {
    console.log('Menu load error:', e);
  }
}

window.addEventListener('load', loadMenu);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(reg => console.log('SW registered:', reg.scope))
      .catch(err => console.log('SW registration failed:', err));
  });
}

window.placeOrder = async function placeOrder() {
  if (!('serviceWorker' in navigator)) {
    alert('Service Worker не підтримується');
    return;
  }

  const reg = await navigator.serviceWorker.ready;

  if ('sync' in reg) {
    await reg.sync.register('send-order');
    alert('Замовлення в черзі! Буде відправлено при появі інтернету.');
  } else {
    alert('Background Sync не підтримується');
  }
};

navigator.serviceWorker.addEventListener('message', event => {
  if (event.data) alert(event.data);
});
