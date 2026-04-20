const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(/slide-in-from-bottom-\d+/g, '');

fs.writeFileSync(filePath, content);
console.log('Replaced slide-in-from-bottom classes');
