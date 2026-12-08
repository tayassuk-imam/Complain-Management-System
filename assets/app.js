/* ResolveDesk static demonstration interactions. No server or real authentication. */
const readComplaints = () => { try { return JSON.parse(localStorage.getItem('rd_demo_complaints') || '[]'); } catch { return []; } };
const saveComplaints = items => localStorage.setItem('rd_demo_complaints', JSON.stringify(items));

document.querySelector('[data-demo-login]')?.addEventListener('submit', e => {
  e.preventDefault();
  const email = e.currentTarget.querySelector('input[type=email]').value;
  localStorage.setItem('rd_demo_user', email);
  location.href = 'dashboard.html';
});
document.querySelector('[data-demo-register]')?.addEventListener('submit', e => {
  e.preventDefault();
  alert('Demo registration complete! This information was not sent to a server. You can now explore the sample dashboard.');
  location.href = 'dashboard.html';
});
document.querySelector('[data-complaint-form]')?.addEventListener('submit', e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const items = readComplaints();
  items.unshift({ id: 'RD-' + Date.now().toString().slice(-6), title: form.get('title'), category: form.get('category'), priority: form.get('priority'), description: form.get('description'), date: new Date().toLocaleDateString(), status: 'Pending' });
  saveComplaints(items);
  alert('Your demo complaint has been saved in this browser only.');
  location.href = 'dashboard.html';
});
const tableBody = document.querySelector('#complaintTable tbody');
if (tableBody) {
  const items = readComplaints();
  items.forEach(item => {
    const row = document.createElement('tr');
    const cells = [item.title, item.category, item.date, item.status];
    cells.forEach((value, index) => {
      const td = document.createElement('td');
      if (index === 0) { const strong = document.createElement('strong'); strong.textContent = value; td.append(strong); const small = document.createElement('div'); small.className = 'subtle'; small.textContent = '#' + item.id; td.append(small); }
      else if (index === 3) { const badge = document.createElement('span'); badge.className = 'badge warning'; badge.textContent = value; td.append(badge); }
      else td.textContent = value;
      row.append(td);
    });
    tableBody.prepend(row);
  });
  const count = document.getElementById('totalCount');
  if (count) count.textContent = 12 + items.length;
}
