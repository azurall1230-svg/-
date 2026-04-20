const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const startStr = 'const AnalysisDrilldownMessage = ({ thinkingProcess }: { thinkingProcess?: string[], key?: React.Key }) => {';
const endStr = 'const AttributionAnalysisMessage = ({ onSendMessage, suggestions, thinkingProcess }: { onSendMessage?: (msg: string) => void, suggestions?: string[], thinkingProcess?: string[], key?: React.Key }) => {';

const startIndex = content.indexOf(startStr);
const endIndex = content.indexOf(endStr);

if (startIndex === -1 || endIndex === -1) {
  console.error('Could not find start or end string');
  process.exit(1);
}

const newComponents = fs.readFileSync('new_components.tsx', 'utf8');

const newContent = content.substring(0, startIndex) + newComponents + '\n\n' + content.substring(endIndex);

fs.writeFileSync('src/App.tsx', newContent);
console.log('Successfully replaced components');
