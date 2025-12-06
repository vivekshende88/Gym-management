import { createMember, listMembers } from './db.js';
import { Logger } from './logger.js';

export async function renderMembers(container) {
  const t = document.getElementById('members-template');
  container.innerHTML = '';
  container.appendChild(t.content.cloneNode(true));

  const form = container.querySelector('#member-form');
  const listEl = container.querySelector('#member-list');

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const name = form.querySelector('#m-name').value.trim();
    const email = form.querySelector('#m-email').value.trim();
    const phone = form.querySelector('#m-phone').value.trim();

    if (!name || !email) {
      document.getElementById('member-msg').textContent = "Name and Email required.";
      return;
    }

    const id = await createMember({ name, email, phone });
    await Logger.info('system', 'CREATE_MEMBER', { memberId: id });

    document.getElementById('member-msg').textContent = "✔ Member Added Successfully!";
    form.reset();
    await refresh();
  });

  async function refresh() {
    const members = await listMembers();

    if (!members.length) {
      listEl.innerHTML = `<p class="small muted">No members found.</p>`;
      return;
    }

    listEl.innerHTML = `
      <table class="member-table">
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Phone</th>
          </tr>
        </thead>
        <tbody>
          ${members.map(m => `
            <tr>
              <td>${m.name}</td>
              <td>${m.email}</td>
              <td>${m.phone || ''}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  await refresh();
}
