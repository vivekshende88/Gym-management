import { addNotification } from './db.js';
import { Logger } from './logger.js';

export async function renderNotifs(container, user) {
  const t = document.getElementById('notifs-template');
  container.innerHTML = '';
  container.appendChild(t.content.cloneNode(true));
  const form = container.querySelector('#notif-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const title = form.querySelector('#n-title').value.trim();
    const body = form.querySelector('#n-body').value.trim();
    await addNotification({ title, body, target: 'all' });
    await Logger.info(user?.uid||'system','CREATE_NOTIFICATION',{title});
    container.querySelector('#notif-msg').textContent = 'Notification saved.';
    form.reset();
  });
}
