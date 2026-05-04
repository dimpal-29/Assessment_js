// ── Utility Module ──────────────────────────────────────────────────────────
const StorageUtil = {
  setItem(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch(e) { return false; }
  },
  getItem(key) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : []; }
    catch(e) { return []; }
  }
};

// ── SubmissionViewer Class ──────────────────────────────────────────────────
class SubmissionViewer {
  constructor() {
    this.allRecords = [];
    this.filtered   = [];
    this._init();
  }

  _init() {
    this.allRecords = StorageUtil.getItem('hotelGuests');
    this.filtered   = [...this.allRecords];
    this._renderStats();
    this._render();
    this._attachSearch();
  }

  _renderStats() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('statTotal').textContent  = this.allRecords.length;
    document.getElementById('statToday').textContent  = this.allRecords.filter(r => r.checkin === today).length;
    document.getElementById('statAdults').textContent = this.allRecords.reduce((s, r) => s + Number(r.adults || 0), 0);
  }

  _render() {
    const container = document.getElementById('tableContent');

    if (this.filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon"><i class="fa-solid fa-hotel"></i></div>
          <h4>No Records Found</h4>
          <p>No guest records match your search.<br>
          <a href="index.html">Register a new guest →</a></p>
        </div>`;
      return;
    }

    const rows = this.filtered.map(r => `
      <tr data-id="${r.id}">
        <td>
          <div class="name-badge">${this._esc(r.fullName)}</div>
          <div class="sub-text">${this._esc(r.email)}</div>
        </td>
        <td>${this._esc(r.phone)}</td>
        <td>
          <div>${this._esc(r.checkin)}</div>
          <div class="sub-text">→ ${this._esc(r.checkout)}</div>
        </td>
        <td><span class="badge-adults">${r.adults} adult${r.adults > 1 ? 's' : ''}</span></td>
        <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${this._esc(r.purpose)}</td>
        <td style="max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${this._esc(r.address)}</td>
        <td><div class="sub-text">${this._esc(r.registered || '')}</div></td>
        <td><button class="btn-del" data-id="${r.id}">Delete</button></td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Guest</th>
              <th>Phone</th>
              <th>Stay Dates</th>
              <th>Adults</th>
              <th>Purpose</th>
              <th>Address</th>
              <th>Registered</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;

    container.addEventListener('click', e => {
      const btn = e.target.closest('.btn-del');
      if (btn) this._deleteRecord(Number(btn.dataset.id));
    });
  }

  _deleteRecord(id) {
    this.allRecords = this.allRecords.filter(r => r.id !== id);
    StorageUtil.setItem('hotelGuests', this.allRecords);
    const q = document.getElementById('searchInput').value.toLowerCase();
    this.filtered = q
      ? this.allRecords.filter(r =>
          r.fullName.toLowerCase().includes(q) ||
          (r.checkin && r.checkin.includes(q)))
      : [...this.allRecords];
    this._renderStats();
    this._render();
    this._showToast('Record deleted successfully.', 'success');
  }

  _attachSearch() {
    document.getElementById('searchInput').addEventListener('input', e => {
      const q = e.target.value.trim().toLowerCase();
      this.filtered = q
        ? this.allRecords.filter(r =>
            r.fullName.toLowerCase().includes(q) ||
            (r.checkin && r.checkin.includes(q)))
        : [...this.allRecords];
      this._render();
    });
  }

  _esc(str = '') {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  _showToast(msg, type = 'success') {
    const c = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = `toast-msg ${type}`;
    t.innerHTML = `<span>${type === 'success' ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-xmark"></i>'}</span> ${msg}`;
    c.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateX(30px)';
      t.style.transition = '0.4s';
      setTimeout(() => t.remove(), 400);
    }, 3000);
  }
}

// ── Init ───────────────────────────────────────────────────────────────────
const viewer = new SubmissionViewer();
