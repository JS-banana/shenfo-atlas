// 生成器每批出的纸底颜色都略有漂移（偏粉、偏黄各几级）。把每张识别插画的纸底
// 拉到同一个颜色，页面再用 mix-blend-mode: darken 叠在纸色底上，纸底就和页面融成一张纸，
// 不会出现一块块色差方框。新增或重画插画后跑一次：
//   node scripts/normalize-paper.mjs            # 处理 src/assets/illustrations/ 全部 JPEG
//   node scripts/normalize-paper.mjs a.jpg b.jpg
import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

// 比 global.css 的 --paper (#F4ECDE) 每通道亮 4 级：纸纹噪点落在页面纸色之上，darken 后看不见。
const PAPER = [248, 240, 226];
const DIR = "src/assets/illustrations";

const files = process.argv.slice(2);
if (files.length === 0) {
  for (const name of await readdir(DIR)) {
    if (name.endsWith(".jpg")) files.push(join(DIR, name));
  }
}

for (const file of files) {
  const paper = await borderMedian(file);
  if (paper.every((value, i) => Math.abs(value - PAPER[i]) <= 2)) {
    console.log(`${file} 已对齐，跳过`);
    continue;
  }
  const gain = paper.map((value, i) => PAPER[i] / value);
  const output = await sharp(file)
    .linear(gain, [0, 0, 0])
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  await writeFile(file, output);
  console.log(`${file} 纸底 ${paper.join(",")} → ${PAPER.join(",")}`);
}

// 只看四边一圈：画面中间是人物，四边按画风规范留白，绝大部分是纸。
async function borderMedian(file) {
  const width = 270;
  const height = 360;
  const band = 10;
  const { data } = await sharp(file)
    .resize(width, height, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const channels = [[], [], []];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x >= band && x < width - band && y >= band && y < height - band) {
        continue;
      }
      const offset = (y * width + x) * 3;
      for (let c = 0; c < 3; c++) channels[c].push(data[offset + c]);
    }
  }
  return channels.map((values) => {
    values.sort((a, b) => a - b);
    return values[Math.floor(values.length / 2)];
  });
}
