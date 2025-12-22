const FitParser = require('fit-file-parser').default;
const fs = require('fs');
const nodePath = require('path');

// Default to sample.fit in test/fixtures if no path provided
const defaultPath = nodePath.join(__dirname, '..', 'test', 'fixtures', 'sample.fit');
const path = process.argv[2] || defaultPath;

console.log('Testing FIT parser...');
console.log('File:', path);

try {
  const buffer = fs.readFileSync(path);
  console.log('File size:', buffer.length, 'bytes');

  const parser = new FitParser({ mode: 'list', force: true });
  parser.parse(buffer, (error, data) => {
    if (error) {
      console.error('Parse error:', error);
      process.exit(1);
    } else {
      console.log('\nParsed successfully!');
      console.log('Records:', data.records?.length || 0);
      console.log('Laps:', data.laps?.length || 0);
      console.log('Sessions:', data.sessions?.length || 0);
      if (data.sessions?.[0]) {
        const session = data.sessions[0];
        console.log('\nSession details:');
        console.log('  Sport:', session.sport);
        console.log('  Distance:', session.total_distance, 'm');
        console.log('  Duration:', session.total_timer_time, 's');
      }
    }
  });
} catch (err) {
  console.error('Error reading file:', err.message);
  process.exit(1);
}
