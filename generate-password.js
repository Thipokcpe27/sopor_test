const bcrypt = require('bcryptjs');

console.log('Generating passwords...\n');
console.log('admin123:', bcrypt.hashSync('admin123', 10));
console.log('rama123:', bcrypt.hashSync('rama123', 10));
console.log('siriraj123:', bcrypt.hashSync('siriraj123', 10));
