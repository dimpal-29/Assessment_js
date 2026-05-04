// ── Utility Module (localStorage helpers) ──────────────────────────────────
const StorageUtil = {
  setItem(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch(e) { console.error('Storage write error:', e); return false; }
  },
  getItem(key) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : [];
    } catch(e) { console.error('Storage read error:', e); return []; }
  }
};

// ── CustomerFormHandler Class ──────────────────────────────────────────────
class CustomerFormHandler {
  constructor(formId) {
    this.form = document.getElementById(formId);
    this.fields = {
      fullName : { el: null, errId: 'err-fullName'  },
      phone    : { el: null, errId: 'err-phone'     },
      email    : { el: null, errId: 'err-email'     },
      address  : { el: null, errId: 'err-address'   },
      aadhar   : { el: null, errId: 'err-aadhar'    },
      checkin  : { el: null, errId: 'err-checkin'   },
      checkout : { el: null, errId: 'err-checkout'  },
      adults   : { el: null, errId: 'err-adults'    },
      purpose  : { el: null, errId: 'err-purpose'   },
    };
    Object.keys(this.fields).forEach(id => {
      this.fields[id].el = document.getElementById(id);
    });
    this._attachEvents();
  }

  // ── Validation helpers ──
  _validateField(id) {
    const val = this.fields[id].el.value.trim();
    let ok = true;

    if (id === 'fullName')  ok = val.length >= 3;
    if (id === 'phone')     ok = /^\d{10}$/.test(val);
    if (id === 'email')     ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    if (id === 'address')   ok = val.length > 0;
    if (id === 'aadhar')    ok = /^\d{12}$/.test(val);
    if (id === 'adults')    ok = Number(val) >= 1 && Number.isInteger(Number(val));
    if (id === 'purpose')   ok = val.length > 0;

    if (id === 'checkin') {
      const today = new Date(); today.setHours(0,0,0,0);
      ok = val && new Date(val) >= today;
    }
    if (id === 'checkout') {
      const cin = this.fields.checkin.el.value;
      ok = val && cin && new Date(val) > new Date(cin);
    }

    const el = this.fields[id].el;
    const err = document.getElementById(this.fields[id].errId);
    el.classList.toggle('is-invalid', !ok);
    el.classList.toggle('is-valid',    ok);
    err.classList.toggle('show',       !ok);
    return ok;
  }

  validateForm() {
    let valid = true;
    Object.keys(this.fields).forEach(id => {
      if (!this._validateField(id)) valid = false;
    });
    return valid;
  }

  saveToLocalStorage(data) {
    const existing = StorageUtil.getItem('hotelGuests');
    existing.push(data);
    return StorageUtil.setItem('hotelGuests', existing);
  }

  clearForm() {
    this.form.reset();
    Object.keys(this.fields).forEach(id => {
      const el = this.fields[id].el;
      el.classList.remove('is-valid', 'is-invalid');
      document.getElementById(this.fields[id].errId).classList.remove('show');
    });
  }

  showMessage(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast-msg ${type}`;
    toast.innerHTML = `<span class="toast-icon">${type === 'success' ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-xmark"></i>'}</span> ${msg}`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'fadeOut 0.4s ease forwards';
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  _collectData() {
    return {
      id        : Date.now(),
      fullName  : this.fields.fullName.el.value.trim(),
      phone     : this.fields.phone.el.value.trim(),
      email     : this.fields.email.el.value.trim(),
      address   : this.fields.address.el.value.trim(),
      aadhar    : this.fields.aadhar.el.value.trim(),
      checkin   : this.fields.checkin.el.value,
      checkout  : this.fields.checkout.el.value,
      adults    : this.fields.adults.el.value,
      purpose   : this.fields.purpose.el.value.trim(),
      registered: new Date().toLocaleString('en-IN'),
    };
  }

  // ── Event Delegation ──
  _attachEvents() {
    this.form.addEventListener('input', e => {
      const id = e.target.id;
      if (this.fields[id]) this._validateField(id);
      if (id === 'checkin' && this.fields.checkout.el.value) this._validateField('checkout');
    });

    this.form.addEventListener('blur', e => {
      const id = e.target.id;
      if (this.fields[id]) this._validateField(id);
    }, true);

    this.form.addEventListener('submit', e => {
      e.preventDefault();
      if (!this.validateForm()) {
        this.showMessage('Please fix the errors before submitting.', 'error');
        return;
      }
      const data = this._collectData();
      if (this.saveToLocalStorage(data)) {
        this.showMessage(`Guest "${data.fullName}" registered successfully!`, 'success');
        this.clearForm();
      } else {
        this.showMessage('Failed to save data. Please try again.', 'error');
      }
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
      this.clearForm();
      this.showMessage('Form cleared.', 'success');
    });
  }
}

// ── Init ───────────────────────────────────────────────────────────────────
const handler = new CustomerFormHandler('guestForm');
