import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const svgBuffer = readFileSync('icon.svg');
const resDir = join('android', 'app', 'src', 'main', 'res');

const sizes = {
  'mipmap-mdpi':    { launcher: 48,  foreground: 108 },
  'mipmap-hdpi':    { launcher: 72,  foreground: 162 },
  'mipmap-xhdpi':   { launcher: 96,  foreground: 216 },
  'mipmap-xxhdpi':  { launcher: 144, foreground: 324 },
  'mipmap-xxxhdpi': { launcher: 192, foreground: 432 },
};

async function generateIcon(size, outputPath) {
  await sharp(svgBuffer)
    .resize(size, size)
    .png()
    .toFile(outputPath);
}

async function generateRoundIcon(size, outputPath) {
  const roundMask = Buffer.from(
    `<svg width="${size}" height="${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="white"/>
    </svg>`
  );
  
  const base = await sharp(svgBuffer)
    .resize(size, size)
    .png()
    .toBuffer();

  await sharp(base)
    .composite([{ input: roundMask, blend: 'dest-in' }])
    .png()
    .toFile(outputPath);
}

async function main() {
  for (const [folder, { launcher, foreground }] of Object.entries(sizes)) {
    const dir = join(resDir, folder);
    
    console.log(`Generating ${folder} (${launcher}px / ${foreground}px)...`);
    
    await generateIcon(launcher, join(dir, 'ic_launcher.png'));
    await generateRoundIcon(launcher, join(dir, 'ic_launcher_round.png'));
    await generateIcon(foreground, join(dir, 'ic_launcher_foreground.png'));
  }
  
  console.log('All icons generated!');
}

main().catch(console.error);
