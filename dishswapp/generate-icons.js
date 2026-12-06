const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'public', 'img', 'dishswapp-symbol.svg');
const outDir = path.join(__dirname, 'generated-icons');

const densities = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192,
};

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  for (const [folder, size] of Object.entries(densities)) {
    const dir = path.join(outDir, folder);
    fs.mkdirSync(dir, { recursive: true });

    const png = await sharp(svgPath)
      .resize(size, size, { fit: 'cover' })
      .png()
      .toBuffer();

    for (const name of ['ic_launcher.png', 'ic_launcher_foreground.png', 'ic_launcher_round.png']) {
      fs.writeFileSync(path.join(dir, name), png);
      console.log(`Wrote ${folder}/${name} (${size}x${size})`);
    }
  }

  console.log('\nRendered into generated-icons/');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
