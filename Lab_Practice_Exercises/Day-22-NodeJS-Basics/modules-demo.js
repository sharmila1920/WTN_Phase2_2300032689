const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'sample-student.txt');

// 1. Buffer demonstration
const buf = Buffer.from('WTN Node.js Buffer Demo - Student Management', 'utf-8');
console.log('Buffer hex:', buf.toString('hex').slice(0, 32) + '...');
console.log('Buffer length (bytes):', buf.length);

// 2. File system write & read
fs.writeFileSync(filePath, buf);
const readBack = fs.readFileSync(filePath, 'utf-8');
console.log('File System read:', readBack);

// 3. Stream demonstration
const readStream = fs.createReadStream(filePath, { encoding: 'utf-8', highWaterMark: 16 });
let chunks = 0;
readStream.on('data', () => { chunks += 1; });
readStream.on('end', () => {
  console.log(`Stream finished reading file in ${chunks} chunks.`);
  fs.unlinkSync(filePath);
});
