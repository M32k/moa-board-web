// Cloudflare Worker 설정 (cf CLI). 빌드 없이 public/ 폴더의 HTML·CSS·JS를 그대로 올린다.
// 배포: npx cf deploy ./public  (GitHub에 push하면 Cloudflare가 자동으로 실행)
import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "moa-board",
    compatibilityDate: "2026-12-19",
    // 4-2에서 도메인을 연결하면 여기에 넣는다: domains: ["moaboard.dpdns.org"],
    previewUrls: false, // 브랜치마다 생기는 미리보기 주소는 끈다
  },
});
