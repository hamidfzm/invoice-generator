/**
 * Invoice Generator Application
 * Handles form management, local storage, and PDF export
 */

// ===================
// State Management
// ===================
const state = {
    lineItems: [],
    currentInvoiceId: null
};

// ===================
// DOM Elements
// ===================
const elements = {
    // Form inputs
    fromName: () => document.getElementById('fromName'),
    fromEmail: () => document.getElementById('fromEmail'),
    fromPhone: () => document.getElementById('fromPhone'),
    fromAddress: () => document.getElementById('fromAddress'),
    toName: () => document.getElementById('toName'),
    toAddress: () => document.getElementById('toAddress'),
    invoiceNumber: () => document.getElementById('invoiceNumber'),
    invoiceDate: () => document.getElementById('invoiceDate'),
    currency: () => document.getElementById('currency'),
    accountName: () => document.getElementById('accountName'),
    iban: () => document.getElementById('iban'),
    bankName: () => document.getElementById('bankName'),
    swiftCode: () => document.getElementById('swiftCode'),
    
    // Containers
    lineItemsContainer: () => document.getElementById('lineItems'),
    savedList: () => document.getElementById('savedList'),
    invoiceDocument: () => document.getElementById('invoiceDocument'),
    
    // Preview elements
    previewFromName: () => document.getElementById('previewFromName'),
    previewFromEmail: () => document.getElementById('previewFromEmail'),
    previewFromPhone: () => document.getElementById('previewFromPhone'),
    previewFromAddress: () => document.getElementById('previewFromAddress'),
    previewToName: () => document.getElementById('previewToName'),
    previewToAddress: () => document.getElementById('previewToAddress'),
    previewInvoiceNumber: () => document.getElementById('previewInvoiceNumber'),
    previewInvoiceDate: () => document.getElementById('previewInvoiceDate'),
    previewTableBody: () => document.getElementById('previewTableBody'),
    previewTotal: () => document.getElementById('previewTotal'),
    previewCurrency: () => document.getElementById('previewCurrency'),
    previewAccountName: () => document.getElementById('previewAccountName'),
    previewIban: () => document.getElementById('previewIban'),
    previewBankName: () => document.getElementById('previewBankName'),
    previewSwiftCode: () => document.getElementById('previewSwiftCode')
};

// ===================
// Utility Functions
// ===================
function formatNumber(num) {
    return num.toLocaleString('en-US', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    });
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    // Parse the date string directly to avoid timezone issues
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
}

function calculateAmount(hours, rate) {
    const h = parseFloat(hours) || 0;
    const r = parseFloat(rate) || 0;
    return h * r;
}

function generateId() {
    return Date.now();
}

// ===================
// Line Items Management
// ===================
function addLineItem() {
    const id = generateId();
    state.lineItems.push({ id, description: '', hours: '', rate: '' });
    renderLineItems();
    updatePreview();
}

function removeLineItem(id) {
    state.lineItems = state.lineItems.filter(item => item.id !== id);
    renderLineItems();
    updatePreview();
}

function updateLineItem(id, field, value) {
    const item = state.lineItems.find(i => i.id === id);
    if (item) {
        item[field] = value;
        // Only update the amount display for this item, don't re-render
        updateLineItemAmount(id);
        updatePreview();
    }
}

function updateLineItemAmount(id) {
    const item = state.lineItems.find(i => i.id === id);
    if (!item) return;
    
    const lineItemElement = document.querySelector(`.line-item[data-id="${id}"]`);
    if (!lineItemElement) return;
    
    const amountInput = lineItemElement.querySelector('input[readonly]');
    if (amountInput) {
        amountInput.value = `$${formatNumber(calculateAmount(item.hours, item.rate))}`;
    }
}

function createLineItemElement(item, canRemove) {
    const div = document.createElement('div');
    div.className = 'line-item';
    div.dataset.id = item.id;
    
    div.innerHTML = `
        <div class="line-item-header">
            <input type="text" 
                   placeholder="Description" 
                   value="${escapeHtml(item.description)}"
                   data-field="description">
            ${canRemove 
                ? `<button class="remove-item" type="button">×</button>` 
                : ''}
        </div>
        <div class="line-item-fields">
            <div class="form-group">
                <label>Hours</label>
                <input type="number" 
                       step="0.5" 
                       placeholder="0" 
                       value="${item.hours}"
                       data-field="hours">
            </div>
            <div class="form-group">
                <label>Rate ($)</label>
                <input type="number" 
                       step="0.01" 
                       placeholder="0.00" 
                       value="${item.rate}"
                       data-field="rate">
            </div>
            <div class="form-group">
                <label>Amount</label>
                <input type="text" 
                       readonly 
                       value="$${formatNumber(calculateAmount(item.hours, item.rate))}">
            </div>
        </div>
    `;
    
    // Add event listeners
    const inputs = div.querySelectorAll('input[data-field]');
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            updateLineItem(item.id, e.target.dataset.field, e.target.value);
        });
    });
    
    const removeBtn = div.querySelector('.remove-item');
    if (removeBtn) {
        removeBtn.addEventListener('click', () => removeLineItem(item.id));
    }
    
    return div;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderLineItems() {
    const container = elements.lineItemsContainer();
    container.innerHTML = '';
    
    const canRemove = state.lineItems.length > 1;
    
    state.lineItems.forEach(item => {
        container.appendChild(createLineItemElement(item, canRemove));
    });
}

// ===================
// Preview Updates
// ===================
function updatePreview() {
    // Update From section
    elements.previewFromName().textContent = elements.fromName().value || 'Your Name,';
    elements.previewFromEmail().textContent = elements.fromEmail().value || 'Your-email@example.com,';
    elements.previewFromPhone().textContent = elements.fromPhone().value || '+00 000 000 0000';
    elements.previewFromAddress().textContent = elements.fromAddress().value || 'Your Address';

    // Update To section
    elements.previewToName().textContent = elements.toName().value || 'Client Name';
    elements.previewToAddress().textContent = elements.toAddress().value || 'Client Address';

    // Update Invoice details
    const invoiceNum = elements.invoiceNumber().value;
    elements.previewInvoiceNumber().textContent = invoiceNum 
        ? `INVOICE ${invoiceNum}` 
        : 'INVOICE #00000';
    
    const invoiceDate = elements.invoiceDate().value;
    elements.previewInvoiceDate().textContent = invoiceDate 
        ? `DATE: ${formatDate(invoiceDate)}` 
        : 'DATE: 00/00/0000';

    // Update Table
    updateInvoiceTable();

    // Update Bank Details
    elements.previewCurrency().textContent = elements.currency().value || 'Euro';
    elements.previewAccountName().textContent = elements.accountName().value || 'ACCOUNT NAME';
    elements.previewIban().textContent = elements.iban().value || 'XX00 0000 0000 0000 0000 00';
    elements.previewBankName().textContent = elements.bankName().value || 'Bank Name';
    elements.previewSwiftCode().textContent = elements.swiftCode().value || 'XXXXXXXX';
}

function updateInvoiceTable() {
    const tableBody = elements.previewTableBody();
    let total = 0;
    
    const filledItems = state.lineItems.filter(
        item => item.description || item.hours || item.rate
    );
    
    if (filledItems.length > 0) {
        tableBody.innerHTML = filledItems.map(item => {
            const amount = calculateAmount(item.hours, item.rate);
            total += amount;
            return `
                <tr>
                    <td>${item.description || 'Service'}</td>
                    <td>${item.hours || '0'}</td>
                    <td>$${formatNumber(parseFloat(item.rate) || 0)}</td>
                    <td>$${formatNumber(amount)}</td>
                </tr>
            `;
        }).join('');
    } else {
        tableBody.innerHTML = `
            <tr>
                <td>Provided service</td>
                <td>XXX</td>
                <td>$XX.XX</td>
                <td>$X,XXX</td>
            </tr>
        `;
    }

    elements.previewTotal().textContent = `$${formatNumber(total)} USD`;
}

// ===================
// Form Data Management
// ===================
function getFormData() {
    return {
        id: state.currentInvoiceId || generateId(),
        fromName: elements.fromName().value,
        fromEmail: elements.fromEmail().value,
        fromPhone: elements.fromPhone().value,
        fromAddress: elements.fromAddress().value,
        toName: elements.toName().value,
        toAddress: elements.toAddress().value,
        invoiceNumber: elements.invoiceNumber().value,
        invoiceDate: elements.invoiceDate().value,
        lineItems: state.lineItems,
        currency: elements.currency().value,
        accountName: elements.accountName().value,
        iban: elements.iban().value,
        bankName: elements.bankName().value,
        swiftCode: elements.swiftCode().value
    };
}

function setFormData(data) {
    state.currentInvoiceId = data.id;
    
    elements.fromName().value = data.fromName || '';
    elements.fromEmail().value = data.fromEmail || '';
    elements.fromPhone().value = data.fromPhone || '';
    elements.fromAddress().value = data.fromAddress || '';
    elements.toName().value = data.toName || '';
    elements.toAddress().value = data.toAddress || '';
    elements.invoiceNumber().value = data.invoiceNumber || '';
    elements.invoiceDate().value = data.invoiceDate || '';
    elements.currency().value = data.currency || '';
    elements.accountName().value = data.accountName || '';
    elements.iban().value = data.iban || '';
    elements.bankName().value = data.bankName || '';
    elements.swiftCode().value = data.swiftCode || '';
    
    state.lineItems = data.lineItems || [{ id: generateId(), description: '', hours: '', rate: '' }];
    
    renderLineItems();
    updatePreview();
}

// ===================
// Local Storage Operations
// ===================
function saveProfile() {
    const profile = {
        fromName: elements.fromName().value,
        fromEmail: elements.fromEmail().value,
        fromPhone: elements.fromPhone().value,
        fromAddress: elements.fromAddress().value,
        currency: elements.currency().value,
        accountName: elements.accountName().value,
        iban: elements.iban().value,
        bankName: elements.bankName().value,
        swiftCode: elements.swiftCode().value
    };
    localStorage.setItem('invoiceProfile', JSON.stringify(profile));
}

function loadProfile() {
    const profile = JSON.parse(localStorage.getItem('invoiceProfile') || '{}');
    
    if (profile.fromName) elements.fromName().value = profile.fromName;
    if (profile.fromEmail) elements.fromEmail().value = profile.fromEmail;
    if (profile.fromPhone) elements.fromPhone().value = profile.fromPhone;
    if (profile.fromAddress) elements.fromAddress().value = profile.fromAddress;
    if (profile.currency) elements.currency().value = profile.currency;
    if (profile.accountName) elements.accountName().value = profile.accountName;
    if (profile.iban) elements.iban().value = profile.iban;
    if (profile.bankName) elements.bankName().value = profile.bankName;
    if (profile.swiftCode) elements.swiftCode().value = profile.swiftCode;
    
    updatePreview();
}

function getInvoices() {
    return JSON.parse(localStorage.getItem('invoices') || '[]');
}

function saveInvoicesToStorage(invoices) {
    localStorage.setItem('invoices', JSON.stringify(invoices));
}

// ===================
// Invoice CRUD Operations
// ===================
function saveInvoice() {
    const data = getFormData();
    
    // Save profile data
    saveProfile();

    // Save invoice
    const invoices = getInvoices();
    const existingIndex = invoices.findIndex(inv => inv.id === data.id);
    
    if (existingIndex >= 0) {
        invoices[existingIndex] = data;
    } else {
        invoices.unshift(data);
    }
    
    saveInvoicesToStorage(invoices);
    state.currentInvoiceId = data.id;
    
    loadSavedInvoices();
    alert('Invoice saved successfully!');
}

function loadInvoice(id) {
    const invoices = getInvoices();
    const invoice = invoices.find(inv => inv.id === id);
    
    if (invoice) {
        setFormData(invoice);
    }
}

function deleteInvoice(id) {
    if (!confirm('Are you sure you want to delete this invoice?')) {
        return;
    }
    
    const invoices = getInvoices().filter(inv => inv.id !== id);
    saveInvoicesToStorage(invoices);
    
    if (state.currentInvoiceId === id) {
        clearForm();
    }
    
    loadSavedInvoices();
}

function loadSavedInvoices() {
    const invoices = getInvoices();
    const container = elements.savedList();
    
    if (invoices.length === 0) {
        container.innerHTML = '<p class="empty-message">No saved invoices yet</p>';
        return;
    }
    
    container.innerHTML = invoices.map(inv => `
        <div class="saved-item" onclick="loadInvoice(${inv.id})">
            <div class="saved-item-info">
                ${inv.invoiceNumber || 'No Number'} - ${inv.toName || 'Unknown'}
                <span>${formatDate(inv.invoiceDate)}</span>
            </div>
            <button class="delete-saved" onclick="event.stopPropagation(); deleteInvoice(${inv.id})">
                🗑️
            </button>
        </div>
    `).join('');
}

// ===================
// Form Actions
// ===================
function clearForm() {
    state.currentInvoiceId = null;
    
    elements.toName().value = '';
    elements.toAddress().value = '';
    elements.invoiceNumber().value = '';
    elements.invoiceDate().valueAsDate = new Date();
    
    state.lineItems = [{ id: generateId(), description: '', hours: '', rate: '' }];
    
    renderLineItems();
    updatePreview();
}

// ===================
// PDF Export
// ===================
function exportToPDF() {
    const element = elements.invoiceDocument();
    const invoiceNum = elements.invoiceNumber().value || 'invoice';
    
    const options = {
        margin: 0.5,
        filename: `${invoiceNum.replace('#', '')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(options).from(element).save();
}

// ===================
// Event Listeners
// ===================
function setupLivePreview() {
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', updatePreview);
    });
}

// ===================
// Initialization
// ===================
function init() {
    // Set default date
    elements.invoiceDate().valueAsDate = new Date();
    
    // Add initial line item
    addLineItem();
    
    // Load saved profile
    loadProfile();
    
    // Load saved invoices list
    loadSavedInvoices();
    
    // Setup live preview
    setupLivePreview();
}

// Start the application when DOM is ready
document.addEventListener('DOMContentLoaded', init);

