// ...existing code...
document.addEventListener('DOMContentLoaded', () => {
  const itemsTBody = document.querySelector('#items-table tbody');
  const addItemBtn = document.getElementById('add-item');
  const updateBtn = document.getElementById('update');
  const printBtn = document.getElementById('print');
  const resetBtn = document.getElementById('reset');
  const preview = document.getElementById('invoice-preview');
  const taxInput = document.getElementById('tax-rate');
  const yearSpan = document.getElementById('year');
  yearSpan.textContent = new Date().getFullYear();

  // ...existing code...

  // Ajout : formatage en FCFA (sans décimales)
  const formatCurrency = amount => {
    return Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' FCFA';
  };

  function createRow(desc = '', qty = 1, price = 0) {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td><input class="desc" type="text" value="${desc}" placeholder="Description"></td>
      <td><input class="qty" type="number" min="0" value="${qty}"></td>
      <td><input class="price" type="number" min="0" step="0.01" value="${price}"></td>
      <td class="line-total">0 FCFA</td>
      <td><button type="button" class="remove-btn">Suppr</button></td>
    `;
    // events
    tr.querySelector('.qty').addEventListener('input', updateTotals);
    tr.querySelector('.price').addEventListener('input', updateTotals);
    tr.querySelector('.desc').addEventListener('input', updateTotals);
    tr.querySelector('.remove-btn').addEventListener('click', () => {
      tr.remove();
      updateTotals();
    });
    itemsTBody.appendChild(tr);
    updateTotals();
  }

  function getItems() {
    const rows = Array.from(itemsTBody.querySelectorAll('tr'));
    return rows.map(r => {
      const desc = r.querySelector('.desc').value || '';
      const qty = parseFloat(r.querySelector('.qty').value) || 0;
      const price = parseFloat(r.querySelector('.price').value) || 0;
      const line = qty * price;
      // affichage ligne en FCFA
      r.querySelector('.line-total').textContent = formatCurrency(line);
      return {desc, qty, price, line};
    });
  }

  function updateTotals() {
    const items = getItems();
    const subtotal = items.reduce((s,i)=> s + i.line, 0);
    const tax = parseFloat(taxInput.value) || 0;
    const taxAmount = subtotal * (tax / 100);
    const total = subtotal + taxAmount;
    renderPreview({items, subtotal, taxAmount, total});
  }

  function renderPreview({items, subtotal, taxAmount, total}) {
    const company = document.getElementById('company-name').value || '';
    const companyAddress = document.getElementById('company-address').value || '';
    const client = document.getElementById('client-name').value || '';
    const clientAddress = document.getElementById('client-address').value || '';
    const invoiceNumber = 'INV-' + Date.now().toString().slice(-6);
    const date = new Date().toLocaleDateString();

    const itemsHtml = items.map(it => `
      <tr>
        <td>${escapeHtml(it.desc)}</td>
        <td style="text-align:center">${it.qty}</td>
        <td style="text-align:right">${formatCurrency(it.price)}</td>
        <td style="text-align:right">${formatCurrency(it.line)}</td>
      </tr>
    `).join('');

    preview.innerHTML = `
      <div class="invoice">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <h2>${escapeHtml(company)}</h2>
            <div>${escapeHtml(companyAddress)}</div>
          </div>
          <div style="text-align:right">
            <div><strong>Facture:</strong> ${invoiceNumber}</div>
            <div><strong>Date:</strong> ${date}</div>
          </div>
        </div>

        <hr>

        <div style="display:flex;justify-content:space-between">
          <div>
            <strong>Facturé à :</strong><br>
            ${escapeHtml(client)}<br>${escapeHtml(clientAddress)}
          </div>
        </div>

        <table style="width:100%; margin-top:12px; border-collapse:collapse">
          <thead>
            <tr><th style="text-align:left">Description</th><th>Qte</th><th style="text-align:right">PU</th><th style="text-align:right">Total</th></tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="totals">
          <div>Sous-total: ${formatCurrency(subtotal)}</div>
          <div>TVA: ${formatCurrency(taxAmount)}</div>
          <div><strong>Total: ${formatCurrency(total)}</strong></div>
        </div>
      </div>
    `;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]));
  }

  // initial rows
  if (!itemsTBody.querySelector('tr')) {
    createRow('Article exemple', 1, 5000);
  }

  addItemBtn.addEventListener('click', () => createRow());
  updateBtn.addEventListener('click', updateTotals);
  taxInput.addEventListener('input', updateTotals);

  printBtn.addEventListener('click', () => {
    window.print();
  });

  resetBtn.addEventListener('click', () => {
    document.getElementById('invoice-form').reset();
    itemsTBody.innerHTML = '';
    createRow('Article exemple',1,5000);
    updateTotals();
  });

  ['company-name','company-address','client-name','client-address'].forEach(id =>  document.getElementById(id).addEventListener('input', updateTotals));

  updateTotals();
});