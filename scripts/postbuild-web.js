// Prepares the web export in dist/ for GitHub Pages:
// - 404.html = index.html, so deep links like /quran-arabic-app/surah/1 load the app
// - .nojekyll, so Pages serves the "_expo" folder (underscore folders are skipped by Jekyll)
const fs = require('fs');
const path = require('path');

const dist = path.join(__dirname, '..', 'dist');
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'));
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('dist/ prepared for GitHub Pages');
