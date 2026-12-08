document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('form[onsubmit]').forEach(form=>form.addEventListener('submit',e=>{if(!confirm('Are you sure you want to continue?'))e.preventDefault()}));
  document.querySelectorAll('button[type="submit"],button:not([type])').forEach(button=>button.addEventListener('click',()=>{if(button.form&&button.form.checkValidity()){button.dataset.originalText=button.textContent.trim();}}));
});

// ResolveDesk: section-level table search (one search box per table section).
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-table-search]').forEach(input => {
    const panel = input.closest('.panel');
    const table = panel ? panel.querySelector('table') : null;
    if (!table) return;
    const rows = Array.from(table.querySelectorAll('tr')).filter(row => row.querySelector('td'));
    let emptyRow = null;
    input.addEventListener('input', () => {
      const query = input.value.trim().toLocaleLowerCase();
      let visible = 0;
      rows.forEach(row => {
        const match = row.textContent.toLocaleLowerCase().includes(query);
        row.hidden = !match;
        if (match) visible++;
      });
      if (!emptyRow && table.tBodies.length) {
        emptyRow = document.createElement('tr');
        emptyRow.className = 'rd-search-empty';
        const cell = document.createElement('td');
        cell.colSpan = table.querySelectorAll('thead th').length || table.querySelector('tr').children.length;
        cell.textContent = 'No matching records found.';
        cell.className = 'rd-search-empty-cell';
        emptyRow.appendChild(cell);
        table.tBodies[0].appendChild(emptyRow);
      }
      if (emptyRow) emptyRow.hidden = visible !== 0;
    });
  });

  // Show a local preview before the profile photo is uploaded.
  const photoInput = document.getElementById('profile-photo-input');
  if (photoInput) {
    photoInput.addEventListener('change', () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        photoInput.value = '';
        alert('Please choose a JPG, PNG or WEBP image.');
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        photoInput.value = '';
        alert('Photo must be 3 MB or smaller.');
        return;
      }
      const preview = document.querySelector('.profile-photo-preview');
      if (preview) {
        const url = URL.createObjectURL(file);
        if (preview.tagName === 'IMG') preview.src = url;
        else {
          const image = document.createElement('img');
          image.className = 'profile-photo-preview';
          image.alt = 'Profile photo preview';
          image.src = url;
          preview.replaceWith(image);
        }
      }
    });
  }
});
