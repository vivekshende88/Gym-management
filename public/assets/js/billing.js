import { createBill } from './db.js';
import { Logger } from './logger.js';

export async function renderBilling(container, user) {
  const t = document.getElementById('billing-template');
  container.innerHTML = '';
  container.appendChild(t.content.cloneNode(true));
  const form = container.querySelector('#bill-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const memberId = form.querySelector('#b-memberId').value.trim();
    const amount = Number(form.querySelector('#b-amount').value);
    const desc = form.querySelector('#b-desc').value.trim();
    const id = await createBill({ memberId, amount, items: [{ desc, price: amount }], status: 'unpaid' });
    await Logger.info(user?.uid||'system','CREATE_BILL',{billId:id, memberId});
    container.querySelector('#bill-msg').textContent = 'Bill created.';
    form.reset();
  });
}
