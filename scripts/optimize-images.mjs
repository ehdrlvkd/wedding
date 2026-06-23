/* ============================================================
   이미지 최적화 스크립트  (실행: npm run images)
   - 입력:  raw-images/  (원본 — 아이폰 HEIC/JPEG/PNG 등, git 미추적)
   - 출력:  public/images/*.webp  (모바일 폭 리사이즈 + 압축)
   - HEIC 변환 / EXIF 회전 자동 보정 / WebP 변환 포함
   OWNER: 개발3팀 — 옵션/품질 튜닝 담당.
   ============================================================ */
import { readdir, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC_DIR = "raw-images";
const OUT_DIR = "public/images";

/** 
 * [모바일 웹 전용 용량 다이어트 튜닝]
 * - MAX_WIDTH: 1440px -> 1080px로 조정 (레티나 화면 기준 가로 해상도에 충분하며, 용량을 40% 이상 추가 절감 가능)
 * - QUALITY: 75 (WebP 표준 권장 품질, 200~300KB 타겟 용량 달성에 완벽히 부합)
 */
const MAX_WIDTH = 1080; 
const QUALITY = 75; 

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  let files = [];
  try {
    files = await readdir(SRC_DIR);
  } catch {
    console.error(
      `\n⚠️  '${SRC_DIR}/' 폴더가 없습니다. 원본 사진을 여기에 넣고 다시 실행하세요.\n`,
    );
    process.exit(1);
  }

  const images = files.filter((f) => /\.(jpe?g|png|heic|heif|webp|tiff?)$/i.test(f));
  if (images.length === 0) {
    console.error(`\n⚠️  '${SRC_DIR}/' 안에 변환할 이미지가 없습니다.\n`);
    process.exit(1);
  }

  console.log(`\n🎞  ${images.length}장 최적화 시작 → ${OUT_DIR}/ (WebP, max ${MAX_WIDTH}px, Quality: ${QUALITY})\n`);

  const manifestItems = [];

  for (const file of images) {
    const base = path.parse(file).name;
    const outFileName = `${base}.webp`;
    const out = path.join(OUT_DIR, outFileName);
    
    await sharp(path.join(SRC_DIR, file))
      .rotate() // EXIF 방향 자동 보정
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(out);
      
    const { size } = await stat(out);
    const sizeKB = Math.round(size / 1024);
    console.log(`  ✓ ${file}  →  ${outFileName}  (${sizeKB} KB)`);
    
    manifestItems.push({
      src: outFileName,
      alt: `두 주인공의 추억 사진 - ${base}`,
      caption: `${base}`
    });
  }

  console.log(`\n✅ 이미지 변환 완료. (${OUT_DIR}/)`);
  console.log(`\n============================================================`);
  console.log(`💡 [개발3팀 꿀팁] 'src/content/photos.ts'의 galleryPhotos 에 아래 코드를 복사해서 붙여넣으세요:\n`);
  
  const generatedCode = manifestItems.map(item => 
    `  { src: "${item.src}", alt: "${item.alt}", caption: "${item.caption}" },`
  ).join('\n');
  
  console.log(`export const galleryPhotos: Photo[] = [\n${generatedCode}\n];`);
  console.log(`============================================================\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
