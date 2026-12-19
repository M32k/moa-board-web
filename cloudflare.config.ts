// Cloudflare Worker 설정 (cf CLI). 빌드 없이 public/ 폴더의 HTML·CSS·JS를 그대로 올린다.
// 배포: npx cf deploy ./public  (GitHub에 push하면 Cloudflare가 자동으로 실행)
import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "moa-board",
    compatibilityDate: "2026-12-19",
    domains: ["moaboard.dpdns.org"], // 4-2: 내 무료 도메인 (DigitalPlat → Cloudflare 네임서버)
    workersDev: true, // workers.dev 주소도 계속 열어 둔다 (5장 확인 뒤 끌지 결정)
    previewUrls: false, // 브랜치마다 생기는 미리보기 주소는 끈다
  },
});
