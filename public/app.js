const API_URL = 'http://localhost:8080/api';
let token = localStorage.getItem('token');
let currentUser = null;

// Login
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (!res.ok) throw new Error('Login failed');

        const data = await res.json();
        token = data.token;
        currentUser = data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(data));

        showDashboard();
    } catch (error) {
        alert('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
});

// Show Dashboard
function showDashboard() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('dashboardPage').classList.remove('hidden');

    const user = JSON.parse(localStorage.getItem('user'));
    document.getElementById('userInfo').textContent = `${user.fullName} (${user.role})`;

    if (user.role === 'ADMIN') {
        document.getElementById('adminControls').classList.remove('hidden');
    }

    loadHospitals();
    loadTransactions();
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.reload();
}

// Load Hospitals
async function loadHospitals() {
    try {
        const res = await fetch(`${API_URL}/hospitals`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const hospitals = await res.json();

        const select = document.querySelector('select[name="hospitalCode"]');
        select.innerHTML = '<option value="">เลือกโรงพยาบาล</option>';
        hospitals.forEach(h => {
            select.innerHTML += `<option value="${h.code}">${h.name}</option>`;
        });
    } catch (error) {
        console.error('Error loading hospitals:', error);
    }
}

// Load Transactions
async function loadTransactions() {
    try {
        const res = await fetch(`${API_URL}/transactions`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const transactions = await res.json();

        updateStats(transactions);
        displayTransactions(transactions);
    } catch (error) {
        console.error('Error loading transactions:', error);
    }
}

// Filter Transactions
async function filterTransactions() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;

    if (!startDate || !endDate) {
        alert('กรุณาเลือกวันที่');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/transactions?startDate=${startDate}&endDate=${endDate}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const transactions = await res.json();

        updateStats(transactions);
        displayTransactions(transactions);
    } catch (error) {
        console.error('Error filtering transactions:', error);
    }
}

// Update Stats
function updateStats(transactions) {
    const total = transactions.length;
    const completed = transactions.filter(t => t.status === 'COMPLETED').length;
    const pending = transactions.filter(t => t.status === 'PENDING').length;
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);

    document.getElementById('totalTransactions').textContent = total;
    document.getElementById('completedTransactions').textContent = completed;
    document.getElementById('pendingTransactions').textContent = pending;
    document.getElementById('totalAmount').textContent = totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 });
}

// Display Transactions
function displayTransactions(transactions) {
    const tbody = document.getElementById('transactionsTable');
    const user = JSON.parse(localStorage.getItem('user'));

    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">ไม่พบข้อมูล</td></tr>';
        return;
    }

    tbody.innerHTML = transactions.map(t => {
        const statusClass = t.status === 'COMPLETED' ? 'badge-success' : 
                           t.status === 'PENDING' ? 'badge-warning' : 'badge-error';
        const statusText = t.status === 'COMPLETED' ? 'สำเร็จ' : 
                          t.status === 'PENDING' ? 'รอดำเนินการ' : 'ยกเลิก';

        return `
            <tr>
                <td>${t.transactionNumber}</td>
                <td>${t.hospitalName}</td>
                <td class="text-right">${t.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                <td>${new Date(t.transferDate).toLocaleDateString('th-TH')}</td>
                <td><span class="badge ${statusClass}">${statusText}</span></td>
                <td>
                    <div class="flex gap-1">
                        <button onclick="viewTransactionDetail('${t.transactionNumber}', '${t.hospitalCode}')" class="btn btn-sm btn-info" title="ดูรายละเอียด">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="showUploadModal('${t.transactionNumber}', '${t.hospitalCode}')" class="btn btn-sm btn-success" title="อัพโหลด">
                            <i class="fas fa-upload"></i>
                        </button>
                        ${user.role === 'ADMIN' ? `
                            <button onclick="showEditModal('${t.transactionNumber}', '${t.hospitalCode}')" class="btn btn-sm btn-warning" title="แก้ไข">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="deleteTransaction('${t.hospitalCode}', '${t.transactionNumber}')" class="btn btn-sm btn-error" title="ลบ">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Show Add Modal
function showAddModal() {
    document.getElementById('addModal').showModal();
}

// Show Upload Modal
function showUploadModal(transactionNumber, hospitalCode) {
    document.getElementById('uploadTransactionNumber').value = transactionNumber;
    document.getElementById('uploadHospitalCode').value = hospitalCode;
    document.getElementById('uploadModal').showModal();
}

// Close Modal
function closeModal(modalId) {
    document.getElementById(modalId).close();
}

// Add Transaction
document.getElementById('addForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const res = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error('Failed to add transaction');

        alert('เพิ่มรายการสำเร็จ');
        closeModal('addModal');
        e.target.reset();
        loadTransactions();
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
});

// Upload Evidence
document.getElementById('uploadForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.append('transactionNumber', document.getElementById('uploadTransactionNumber').value);
    formData.append('hospitalCode', document.getElementById('uploadHospitalCode').value);

    try {
        const res = await fetch(`${API_URL}/files/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });

        if (!res.ok) throw new Error('Failed to upload file');

        alert('อัพโหลดสำเร็จ');
        closeModal('uploadModal');
        e.target.reset();
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
});

// Delete Transaction
async function deleteTransaction(hospitalCode, transactionNumber) {
    if (!confirm('ต้องการลบรายการนี้?')) return;

    try {
        const res = await fetch(`${API_URL}/transactions/${hospitalCode}/${transactionNumber}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!res.ok) throw new Error('Failed to delete');

        alert('ลบสำเร็จ');
        loadTransactions();
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

// View Transaction Detail
async function viewTransactionDetail(transactionNumber, hospitalCode) {
    try {
        const res = await fetch(`${API_URL}/transactions/${hospitalCode}/${transactionNumber}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const transaction = await res.json();

        let html = `
            <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="text-sm font-semibold text-gray-600">เลขที่การโอน</label>
                        <p class="text-lg">${transaction.transactionNumber}</p>
                    </div>
                    <div>
                        <label class="text-sm font-semibold text-gray-600">โรงพยาบาล</label>
                        <p class="text-lg">${transaction.hospitalName}</p>
                    </div>
                    <div>
                        <label class="text-sm font-semibold text-gray-600">จำนวนเงิน</label>
                        <p class="text-lg font-bold text-blue-600">${transaction.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</p>
                    </div>
                    <div>
                        <label class="text-sm font-semibold text-gray-600">วันที่โอน</label>
                        <p class="text-lg">${new Date(transaction.transferDate).toLocaleDateString('th-TH')}</p>
                    </div>
                    <div>
                        <label class="text-sm font-semibold text-gray-600">สถานะ</label>
                        <p><span class="badge ${transaction.status === 'COMPLETED' ? 'badge-success' : 'badge-warning'}">${transaction.status}</span></p>
                    </div>
                    <div>
                        <label class="text-sm font-semibold text-gray-600">เลขที่อ้างอิง</label>
                        <p class="text-lg">${transaction.referenceNumber || '-'}</p>
                    </div>
                </div>
                <div>
                    <label class="text-sm font-semibold text-gray-600">รายละเอียด</label>
                    <p class="text-base">${transaction.description || '-'}</p>
                </div>
                <div>
                    <label class="text-sm font-semibold text-gray-600">สร้างโดย</label>
                    <p class="text-sm text-gray-600">${transaction.createdBy} | ${new Date(transaction.createdAt).toLocaleString('th-TH')}</p>
                </div>
                <hr>
                <div>
                    <h4 class="font-bold text-lg mb-3">หลักฐานการโอนเงิน (${transaction.evidences?.length || 0} ไฟล์)</h4>
        `;
        
        if (transaction.evidences && transaction.evidences.length > 0) {
            transaction.evidences.forEach(e => {
                html += `
                    <div class="card bg-base-100 shadow mb-2">
                        <div class="card-body p-4">
                            <div class="flex justify-between items-center">
                                <div>
                                    <h5 class="font-semibold">${e.fileName}</h5>
                                    <p class="text-sm text-gray-600">${e.description || '-'}</p>
                                    <p class="text-xs text-gray-500">อัพโหลดโดย: ${e.uploadedBy} | ${new Date(e.uploadedAt).toLocaleString('th-TH')}</p>
                                </div>
                                <a href="${API_URL}/files/download/${e.filePath}" class="btn btn-sm btn-primary" target="_blank">
                                    <i class="fas fa-download"></i> ดาวน์โหลด
                                </a>
                            </div>
                        </div>
                    </div>
                `;
            });
        } else {
            html += '<p class="text-center text-gray-500">ยังไม่มีหลักฐาน</p>';
        }
        
        html += '</div></div>';

        // แสดงใน alert (ควรใช้ modal แทน)
        const detailModal = document.createElement('dialog');
        detailModal.className = 'modal';
        detailModal.innerHTML = `
            <div class="modal-box max-w-3xl">
                <h3 class="font-bold text-lg mb-4">รายละเอียดการโอนเงิน</h3>
                ${html}
                <div class="modal-action">
                    <button onclick="this.closest('dialog').close()" class="btn">ปิด</button>
                </div>
            </div>
            <form method="dialog" class="modal-backdrop"><button>close</button></form>
        `;
        document.body.appendChild(detailModal);
        detailModal.showModal();
        
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

// Show Edit Modal
async function showEditModal(transactionNumber, hospitalCode) {
    try {
        const res = await fetch(`${API_URL}/transactions/${hospitalCode}/${transactionNumber}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const transaction = await res.json();

        // สร้าง modal แก้ไข
        const editModal = document.createElement('dialog');
        editModal.className = 'modal';
        editModal.id = 'editTransactionModal';
        editModal.innerHTML = `
            <div class="modal-box">
                <h3 class="font-bold text-lg mb-4">แก้ไขรายการโอนเงิน</h3>
                <form id="editTransactionForm" class="space-y-4">
                    <input type="hidden" name="transactionNumber" value="${transaction.transactionNumber}">
                    <input type="hidden" name="hospitalCode" value="${transaction.hospitalCode}">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-control">
                            <label class="label"><span class="label-text">จำนวนเงิน</span></label>
                            <input type="number" name="amount" value="${transaction.amount}" class="input input-bordered" required />
                        </div>
                        <div class="form-control">
                            <label class="label"><span class="label-text">วันที่โอน</span></label>
                            <input type="date" name="transferDate" value="${transaction.transferDate}" class="input input-bordered" required />
                        </div>
                        <div class="form-control">
                            <label class="label"><span class="label-text">สถานะ</span></label>
                            <select name="status" class="select select-bordered" required>
                                <option value="PENDING" ${transaction.status === 'PENDING' ? 'selected' : ''}>รอดำเนินการ</option>
                                <option value="COMPLETED" ${transaction.status === 'COMPLETED' ? 'selected' : ''}>สำเร็จ</option>
                                <option value="CANCELLED" ${transaction.status === 'CANCELLED' ? 'selected' : ''}>ยกเลิก</option>
                            </select>
                        </div>
                        <div class="form-control">
                            <label class="label"><span class="label-text">เลขที่อ้างอิง</span></label>
                            <input type="text" name="referenceNumber" value="${transaction.referenceNumber || ''}" class="input input-bordered" />
                        </div>
                    </div>
                    <div class="form-control">
                        <label class="label"><span class="label-text">รายละเอียด</span></label>
                        <textarea name="description" class="textarea textarea-bordered" rows="3">${transaction.description || ''}</textarea>
                    </div>
                    <div class="modal-action">
                        <button type="button" onclick="this.closest('dialog').close()" class="btn">ยกเลิก</button>
                        <button type="submit" class="btn btn-primary">บันทึก</button>
                    </div>
                </form>
            </div>
            <form method="dialog" class="modal-backdrop"><button>close</button></form>
        `;
        document.body.appendChild(editModal);
        
        // Handle form submit
        document.getElementById('editTransactionForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData);
            
            try {
                const res = await fetch(`${API_URL}/transactions/${data.transactionNumber}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(data)
                });

                if (!res.ok) throw new Error('Failed to update');

                alert('แก้ไขสำเร็จ');
                editModal.close();
                editModal.remove();
                loadTransactions();
            } catch (error) {
                alert('เกิดข้อผิดพลาด: ' + error.message);
            }
        });
        
        editModal.showModal();
        
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

// View Evidence
async function viewEvidence(transactionNumber, hospitalCode) {
    try {
        const res = await fetch(`${API_URL}/transactions/${hospitalCode}/${transactionNumber}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const transaction = await res.json();

        let html = '<div class="space-y-4">';
        
        if (transaction.evidences && transaction.evidences.length > 0) {
            transaction.evidences.forEach(e => {
                html += `
                    <div class="card bg-base-100 shadow">
                        <div class="card-body">
                            <div class="flex justify-between items-start">
                                <div>
                                    <h4 class="font-bold">${e.fileName}</h4>
                                    <p class="text-sm text-gray-600">${e.description || '-'}</p>
                                    <p class="text-xs text-gray-500">
                                        อัพโหลดโดย: ${e.uploadedBy} | 
                                        ${new Date(e.uploadedAt).toLocaleString('th-TH')}
                                    </p>
                                </div>
                                <div class="flex gap-2">
                                    <a href="${API_URL}/files/download/${e.filePath}" 
                                       class="btn btn-sm btn-primary" target="_blank">
                                        <i class="fas fa-download"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        } else {
            html += '<p class="text-center text-gray-500">ยังไม่มีหลักฐาน</p>';
        }
        
        html += '</div>';

        // แสดงใน modal (ต้องสร้าง modal ใหม่)
        alert('ดูหลักฐาน: ' + transaction.evidences.length + ' ไฟล์');
        
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

// Export Data
async function exportData() {
    try {
        const res = await fetch(`${API_URL}/export`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        // Convert to CSV
        const csv = convertToCSV(data);
        downloadCSV(csv, 'transactions.csv');
        
        alert('Export สำเร็จ');
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

function convertToCSV(data) {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add BOM for Excel UTF-8
    csvRows.push('\ufeff');
    
    // Headers
    csvRows.push(headers.join(','));
    
    // Data
    data.forEach(row => {
        const values = headers.map(header => {
            const val = row[header];
            return `"${val}"`;
        });
        csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

// Manage Hospitals
function showManageHospitalsModal() {
    document.getElementById('hospitalsModal').showModal();
    loadHospitalsList();
}

function toggleAddHospitalForm() {
    const form = document.getElementById('addHospitalForm');
    form.classList.toggle('hidden');
}

async function loadHospitalsList() {
    try {
        const res = await fetch(`${API_URL}/hospitals`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const hospitals = await res.json();

        const tbody = document.getElementById('hospitalsList');
        if (hospitals.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">ไม่พบข้อมูล</td></tr>';
            return;
        }

        tbody.innerHTML = hospitals.map(h => `
            <tr>
                <td>${h.code}</td>
                <td>${h.name}</td>
                <td>${h.province}</td>
                <td>${h.phoneNumber || '-'}</td>
                <td><span class="badge ${h.active ? 'badge-success' : 'badge-error'}">${h.active ? 'ใช้งาน' : 'ปิด'}</span></td>
                <td>
                    <button onclick="deleteHospital('${h.code}')" class="btn btn-xs btn-error">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading hospitals:', error);
    }
}

document.getElementById('hospitalForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const res = await fetch(`${API_URL}/hospitals`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error('Failed to add hospital');

        alert('เพิ่มโรงพยาบาลสำเร็จ');
        e.target.reset();
        toggleAddHospitalForm();
        loadHospitalsList();
        loadHospitals(); // Reload for dropdown
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
});

async function deleteHospital(code) {
    if (!confirm('ต้องการลบโรงพยาบาลนี้?')) return;

    try {
        const res = await fetch(`${API_URL}/hospitals/${code}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!res.ok) throw new Error('Failed to delete');

        alert('ลบสำเร็จ');
        loadHospitalsList();
        loadHospitals();
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

// Manage Users
function showManageUsersModal() {
    document.getElementById('usersModal').showModal();
    loadUsersList();
    loadHospitalsForUserForm();
}

function toggleAddUserForm() {
    const form = document.getElementById('addUserForm');
    form.classList.toggle('hidden');
}

function toggleHospitalSelect(select) {
    const div = document.getElementById('hospitalSelectDiv');
    if (select.value === 'HOSPITAL_USER') {
        div.style.display = 'block';
    } else {
        div.style.display = 'none';
    }
}

async function loadHospitalsForUserForm() {
    try {
        const res = await fetch(`${API_URL}/hospitals`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const hospitals = await res.json();

        const select = document.getElementById('userHospitalSelect');
        select.innerHTML = '<option value="">เลือกโรงพยาบาล</option>';
        hospitals.forEach(h => {
            select.innerHTML += `<option value="${h.code}">${h.name}</option>`;
        });
    } catch (error) {
        console.error('Error loading hospitals:', error);
    }
}

async function loadUsersList() {
    try {
        const res = await fetch(`${API_URL}/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const users = await res.json();

        const tbody = document.getElementById('usersList');
        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">ไม่พบข้อมูล</td></tr>';
            return;
        }

        tbody.innerHTML = users.map(u => `
            <tr>
                <td>${u.username}</td>
                <td>${u.fullName}</td>
                <td><span class="badge ${u.role === 'ADMIN' ? 'badge-primary' : 'badge-secondary'}">${u.role}</span></td>
                <td>${u.hospitalCode || '-'}</td>
                <td><span class="badge ${u.active ? 'badge-success' : 'badge-error'}">${u.active ? 'ใช้งาน' : 'ปิด'}</span></td>
                <td>
                    ${u.username !== 'admin' ? `
                        <button onclick="deleteUser('${u.username}')" class="btn btn-xs btn-error">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : '-'}
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

document.getElementById('userForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const res = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error('Failed to add user');

        alert('เพิ่มผู้ใช้สำเร็จ');
        e.target.reset();
        toggleAddUserForm();
        loadUsersList();
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
});

async function deleteUser(username) {
    if (!confirm('ต้องการลบผู้ใช้นี้?')) return;

    try {
        const res = await fetch(`${API_URL}/users/${username}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!res.ok) throw new Error('Failed to delete');

        alert('ลบสำเร็จ');
        loadUsersList();
    } catch (error) {
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

// Initialize
if (token) {
    showDashboard();
}
