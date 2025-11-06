const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const app = express();
const PORT = 8080;
const JWT_SECRET = 'railway-secret-key-2024';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// สร้างโฟลเดอร์
const folders = ['data', 'uploads'];
folders.forEach(folder => {
    if (!fs.existsSync(folder)) {
        fs.mkdirSync(folder, { recursive: true });
    }
});

// File Upload Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('ไฟล์ต้องเป็น PDF, JPG, PNG เท่านั้น'));
    }
});

// Helper Functions
const readJSON = (filename) => {
    const filepath = path.join('data', filename);
    if (!fs.existsSync(filepath)) {
        return [];
    }
    try {
        return JSON.parse(fs.readFileSync(filepath, 'utf8'));
    } catch (error) {
        console.error(`Error reading ${filename}:`, error);
        return [];
    }
};

const writeJSON = (filename, data) => {
    const filepath = path.join('data', filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
};

// Initialize Data
const initializeData = () => {
    // Hospitals
    if (!fs.existsSync('data/hospitals.json')) {
        const hospitals = [
            {
                code: 'H001',
                name: 'โรงพยาบาลรามาธิบดี',
                province: 'กรุงเทพมหานคร',
                address: '270 ถนนพระราม 6 เขตราชเทวี',
                phoneNumber: '02-201-1000',
                email: 'info@rama.mahidol.ac.th',
                active: true
            },
            {
                code: 'H002',
                name: 'โรงพยาบาลศิริราช',
                province: 'กรุงเทพมหานคร',
                address: '2 ถนนวังหลัง เขตบางกอกน้อย',
                phoneNumber: '02-419-7000',
                email: 'info@si.mahidol.ac.th',
                active: true
            },
            {
                code: 'H003',
                name: 'โรงพยาบาลจุฬาลงกรณ์',
                province: 'กรุงเทพมหานคร',
                address: '1873 ถนนพระราม 4 เขตปทุมวัน',
                phoneNumber: '02-256-4000',
                email: 'info@chula.ac.th',
                active: true
            }
        ];
        writeJSON('hospitals.json', hospitals);
    }

    // Users
    if (!fs.existsSync('data/users.json')) {
        const users = [
            {
                username: 'admin',
                password: bcrypt.hashSync('admin123', 10),
                fullName: 'ผู้ดูแลระบบ',
                email: 'admin@railway.co.th',
                role: 'ADMIN',
                hospitalCode: null,
                active: true
            },
            {
                username: 'rama_user',
                password: bcrypt.hashSync('rama123', 10),
                fullName: 'เจ้าหน้าที่โรงพยาบาลรามาธิบดี',
                email: 'user@rama.mahidol.ac.th',
                role: 'HOSPITAL_USER',
                hospitalCode: 'H001',
                active: true
            },
            {
                username: 'siriraj_user',
                password: bcrypt.hashSync('siriraj123', 10),
                fullName: 'เจ้าหน้าที่โรงพยาบาลศิริราช',
                email: 'user@si.mahidol.ac.th',
                role: 'HOSPITAL_USER',
                hospitalCode: 'H002',
                active: true
            }
        ];
        writeJSON('users.json', users);
    }

    // Transactions for each hospital
    ['H001', 'H002', 'H003'].forEach((code, index) => {
        const filename = `transactions_${code}.json`;
        if (!fs.existsSync(`data/${filename}`)) {
            const transactions = [
                {
                    transactionNumber: `TXN2024${String(index + 1).padStart(3, '0')}`,
                    hospitalCode: code,
                    amount: 150000 + (index * 50000),
                    transferDate: new Date(Date.now() - (index + 1) * 86400000).toISOString().split('T')[0],
                    status: index === 2 ? 'PENDING' : 'COMPLETED',
                    description: 'ค่ารักษาพยาบาลพนักงานการรถไฟ เดือนมกราคม 2567',
                    referenceNumber: `REF${String(index + 1).padStart(3, '0')}`,
                    createdAt: new Date().toISOString(),
                    createdBy: 'admin',
                    evidences: []
                }
            ];
            writeJSON(filename, transactions);
        }
    });

    console.log('✓ ข้อมูลเริ่มต้นพร้อมแล้ว');
};

// Middleware: Verify Token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'ไม่พบ Token' });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token ไม่ถูกต้อง' });
    }
};

// Middleware: Admin Only
const adminOnly = (req, res, next) => {
    if (req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'ไม่มีสิทธิ์เข้าถึง' });
    }
    next();
};

// ==================== API Routes ====================

// Login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const users = readJSON('users.json');
    const user = users.find(u => u.username === username);

    if (!user || !user.active) {
        return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    const token = jwt.sign(
        { username: user.username, role: user.role, hospitalCode: user.hospitalCode },
        JWT_SECRET,
        { expiresIn: '24h' }
    );

    const hospitals = readJSON('hospitals.json');
    const hospital = hospitals.find(h => h.code === user.hospitalCode);

    res.json({
        token,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        hospitalCode: user.hospitalCode,
        hospitalName: hospital ? hospital.name : null
    });
});

// Get Transactions
app.get('/api/transactions', verifyToken, (req, res) => {
    const { startDate, endDate } = req.query;
    let allTransactions = [];

    if (req.user.role === 'ADMIN') {
        // Admin เห็นทั้งหมด
        const hospitals = readJSON('hospitals.json');
        hospitals.forEach(hospital => {
            const transactions = readJSON(`transactions_${hospital.code}.json`);
            transactions.forEach(t => {
                t.hospitalName = hospital.name;
            });
            allTransactions = allTransactions.concat(transactions);
        });
    } else {
        // Hospital User เห็นเฉพาะของตัวเอง
        const transactions = readJSON(`transactions_${req.user.hospitalCode}.json`);
        const hospitals = readJSON('hospitals.json');
        const hospital = hospitals.find(h => h.code === req.user.hospitalCode);
        transactions.forEach(t => {
            t.hospitalName = hospital ? hospital.name : '';
        });
        allTransactions = transactions;
    }

    // Filter by date
    if (startDate && endDate) {
        allTransactions = allTransactions.filter(t => {
            return t.transferDate >= startDate && t.transferDate <= endDate;
        });
    }

    res.json(allTransactions);
});

// Add Transaction (Admin only)
app.post('/api/transactions', verifyToken, adminOnly, (req, res) => {
    const { transactionNumber, hospitalCode, amount, transferDate, status, description, referenceNumber } = req.body;
    
    const transactions = readJSON(`transactions_${hospitalCode}.json`);
    
    // ตรวจสอบเลขที่ซ้ำ
    if (transactions.find(t => t.transactionNumber === transactionNumber)) {
        return res.status(400).json({ error: 'เลขที่การโอนซ้ำ' });
    }

    const newTransaction = {
        transactionNumber,
        hospitalCode,
        amount: parseFloat(amount),
        transferDate,
        status,
        description,
        referenceNumber,
        createdAt: new Date().toISOString(),
        createdBy: req.user.username,
        evidences: []
    };

    transactions.push(newTransaction);
    writeJSON(`transactions_${hospitalCode}.json`, transactions);

    res.status(201).json(newTransaction);
});

// Update Transaction (Admin only)
app.put('/api/transactions/:transactionNumber', verifyToken, adminOnly, (req, res) => {
    const { transactionNumber } = req.params;
    const { hospitalCode, amount, transferDate, status, description, referenceNumber } = req.body;

    const transactions = readJSON(`transactions_${hospitalCode}.json`);
    const index = transactions.findIndex(t => t.transactionNumber === transactionNumber);

    if (index === -1) {
        return res.status(404).json({ error: 'ไม่พบรายการ' });
    }

    transactions[index] = {
        ...transactions[index],
        amount: parseFloat(amount),
        transferDate,
        status,
        description,
        referenceNumber,
        updatedAt: new Date().toISOString()
    };

    writeJSON(`transactions_${hospitalCode}.json`, transactions);
    res.json(transactions[index]);
});

// Delete Transaction (Admin only)
app.delete('/api/transactions/:hospitalCode/:transactionNumber', verifyToken, adminOnly, (req, res) => {
    const { hospitalCode, transactionNumber } = req.params;

    let transactions = readJSON(`transactions_${hospitalCode}.json`);
    transactions = transactions.filter(t => t.transactionNumber !== transactionNumber);
    writeJSON(`transactions_${hospitalCode}.json`, transactions);

    res.json({ message: 'ลบสำเร็จ' });
});

// Upload Evidence
app.post('/api/files/upload', verifyToken, upload.single('file'), (req, res) => {
    const { transactionNumber, hospitalCode, description } = req.body;

    if (!req.file) {
        return res.status(400).json({ error: 'ไม่พบไฟล์' });
    }

    const transactions = readJSON(`transactions_${hospitalCode}.json`);
    const transaction = transactions.find(t => t.transactionNumber === transactionNumber);

    if (!transaction) {
        return res.status(404).json({ error: 'ไม่พบรายการ' });
    }

    const evidence = {
        id: Date.now().toString(),
        fileName: req.file.originalname,
        filePath: req.file.filename,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        description: description || '',
        uploadedAt: new Date().toISOString(),
        uploadedBy: req.user.username
    };

    transaction.evidences.push(evidence);
    writeJSON(`transactions_${hospitalCode}.json`, transactions);

    res.json(evidence);
});

// Get Hospitals
app.get('/api/hospitals', verifyToken, (req, res) => {
    const hospitals = readJSON('hospitals.json');
    res.json(hospitals);
});

// Get Users (Admin only)
app.get('/api/users', verifyToken, adminOnly, (req, res) => {
    const users = readJSON('users.json');
    const safeUsers = users.map(u => {
        const { password, ...rest } = u;
        return rest;
    });
    res.json(safeUsers);
});

// Add Hospital (Admin only)
app.post('/api/hospitals', verifyToken, adminOnly, (req, res) => {
    const { code, name, province, address, phoneNumber, email } = req.body;
    const hospitals = readJSON('hospitals.json');
    
    if (hospitals.find(h => h.code === code)) {
        return res.status(400).json({ error: 'รหัสโรงพยาบาลซ้ำ' });
    }

    const newHospital = {
        code,
        name,
        province,
        address,
        phoneNumber,
        email,
        active: true
    };

    hospitals.push(newHospital);
    writeJSON('hospitals.json', hospitals);
    
    // สร้างไฟล์รายการโอนเงินสำหรับโรงพยาบาลใหม่
    writeJSON(`transactions_${code}.json`, []);

    res.status(201).json(newHospital);
});

// Update Hospital (Admin only)
app.put('/api/hospitals/:code', verifyToken, adminOnly, (req, res) => {
    const { code } = req.params;
    const { name, province, address, phoneNumber, email, active } = req.body;
    
    const hospitals = readJSON('hospitals.json');
    const index = hospitals.findIndex(h => h.code === code);

    if (index === -1) {
        return res.status(404).json({ error: 'ไม่พบโรงพยาบาล' });
    }

    hospitals[index] = {
        ...hospitals[index],
        name,
        province,
        address,
        phoneNumber,
        email,
        active
    };

    writeJSON('hospitals.json', hospitals);
    res.json(hospitals[index]);
});

// Delete Hospital (Admin only)
app.delete('/api/hospitals/:code', verifyToken, adminOnly, (req, res) => {
    const { code } = req.params;
    
    let hospitals = readJSON('hospitals.json');
    hospitals = hospitals.filter(h => h.code !== code);
    writeJSON('hospitals.json', hospitals);

    res.json({ message: 'ลบสำเร็จ' });
});

// Add User (Admin only)
app.post('/api/users', verifyToken, adminOnly, (req, res) => {
    const { username, password, fullName, email, role, hospitalCode } = req.body;
    const users = readJSON('users.json');
    
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'ชื่อผู้ใช้ซ้ำ' });
    }

    const newUser = {
        username,
        password: bcrypt.hashSync(password, 10),
        fullName,
        email,
        role,
        hospitalCode: role === 'HOSPITAL_USER' ? hospitalCode : null,
        active: true
    };

    users.push(newUser);
    writeJSON('users.json', users);

    const { password: _, ...safeUser } = newUser;
    res.status(201).json(safeUser);
});

// Update User (Admin only)
app.put('/api/users/:username', verifyToken, adminOnly, (req, res) => {
    const { username } = req.params;
    const { fullName, email, role, hospitalCode, active, newPassword } = req.body;
    
    const users = readJSON('users.json');
    const index = users.findIndex(u => u.username === username);

    if (index === -1) {
        return res.status(404).json({ error: 'ไม่พบผู้ใช้' });
    }

    users[index] = {
        ...users[index],
        fullName,
        email,
        role,
        hospitalCode: role === 'HOSPITAL_USER' ? hospitalCode : null,
        active
    };

    if (newPassword) {
        users[index].password = bcrypt.hashSync(newPassword, 10);
    }

    writeJSON('users.json', users);
    
    const { password: _, ...safeUser } = users[index];
    res.json(safeUser);
});

// Delete User (Admin only)
app.delete('/api/users/:username', verifyToken, adminOnly, (req, res) => {
    const { username } = req.params;
    
    if (username === 'admin') {
        return res.status(400).json({ error: 'ไม่สามารถลบ Admin ได้' });
    }

    let users = readJSON('users.json');
    users = users.filter(u => u.username !== username);
    writeJSON('users.json', users);

    res.json({ message: 'ลบสำเร็จ' });
});

// Get Transaction by Number
app.get('/api/transactions/:hospitalCode/:transactionNumber', verifyToken, (req, res) => {
    const { hospitalCode, transactionNumber } = req.params;
    
    // ตรวจสอบสิทธิ์
    if (req.user.role !== 'ADMIN' && req.user.hospitalCode !== hospitalCode) {
        return res.status(403).json({ error: 'ไม่มีสิทธิ์เข้าถึง' });
    }

    const transactions = readJSON(`transactions_${hospitalCode}.json`);
    const transaction = transactions.find(t => t.transactionNumber === transactionNumber);

    if (!transaction) {
        return res.status(404).json({ error: 'ไม่พบรายการ' });
    }

    const hospitals = readJSON('hospitals.json');
    const hospital = hospitals.find(h => h.code === hospitalCode);
    transaction.hospitalName = hospital ? hospital.name : '';

    res.json(transaction);
});

// Download Evidence
app.get('/api/files/download/:filename', verifyToken, (req, res) => {
    const { filename } = req.params;
    const filepath = path.join('uploads', filename);

    if (!fs.existsSync(filepath)) {
        return res.status(404).json({ error: 'ไม่พบไฟล์' });
    }

    res.download(filepath);
});

// Delete Evidence (Admin only)
app.delete('/api/files/:hospitalCode/:transactionNumber/:evidenceId', verifyToken, adminOnly, (req, res) => {
    const { hospitalCode, transactionNumber, evidenceId } = req.params;

    const transactions = readJSON(`transactions_${hospitalCode}.json`);
    const transaction = transactions.find(t => t.transactionNumber === transactionNumber);

    if (!transaction) {
        return res.status(404).json({ error: 'ไม่พบรายการ' });
    }

    const evidence = transaction.evidences.find(e => e.id === evidenceId);
    if (evidence) {
        // ลบไฟล์
        const filepath = path.join('uploads', evidence.filePath);
        if (fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
        }

        // ลบจาก array
        transaction.evidences = transaction.evidences.filter(e => e.id !== evidenceId);
        writeJSON(`transactions_${hospitalCode}.json`, transactions);
    }

    res.json({ message: 'ลบสำเร็จ' });
});

// Export Data (Admin only)
app.get('/api/export', verifyToken, adminOnly, (req, res) => {
    const hospitals = readJSON('hospitals.json');
    let allData = [];

    hospitals.forEach(hospital => {
        const transactions = readJSON(`transactions_${hospital.code}.json`);
        transactions.forEach(t => {
            allData.push({
                เลขที่การโอน: t.transactionNumber,
                โรงพยาบาล: hospital.name,
                จำนวนเงิน: t.amount,
                วันที่โอน: t.transferDate,
                สถานะ: t.status,
                รายละเอียด: t.description,
                เลขที่อ้างอิง: t.referenceNumber,
                สร้างโดย: t.createdBy,
                วันที่สร้าง: t.createdAt
            });
        });
    });

    res.json(allData);
});

// Start Server
initializeData();
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║     🚂 ระบบจัดการข้อมูลการโอนเงิน                        ║
║        การรถไฟแห่งประเทศไทย                              ║
║                                                            ║
║     🌐 Server: http://localhost:${PORT}                      ║
║     📁 Data: ./data/ (JSON Files)                         ║
║     📤 Uploads: ./uploads/                                ║
║                                                            ║
║     👤 Login:                                             ║
║        Admin: admin / admin123                            ║
║        Hospital: rama_user / rama123                      ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
});
