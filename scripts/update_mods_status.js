const fs = require('fs');
const path = require('path');

const modsFile = path.join(__dirname, '../data/mods.json');
const mods = JSON.parse(fs.readFileSync(modsFile, 'utf8'));

mods.forEach(mod => {
  const filePath = path.join(__dirname, `../data/mobs/${mod.slug}.json`);
  if (fs.existsSync(filePath)) {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      mod.entryCount = (data.mobs || []).length;
      mod.documented = true;
    } catch (e) {
      console.warn(`Failed reading ${filePath}`);
    }
  }
});

fs.writeFileSync(modsFile, JSON.stringify(mods, null, 2));
console.log("Successfully updated data/mods.json!");
