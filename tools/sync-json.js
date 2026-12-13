const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'questions.json'), 'utf8'));
fs.writeFileSync(path.join(root, 'questions.js'), 'window.QUIZ_DATA = ' + JSON.stringify(data) + ';\n');
console.log(`questions.js written (${data.questions.length} questions)`);
