# 클리닉GEO — 병의원 AI 검색(GEO/AEO) 노출 관리 랜딩

성형외과·피부과·치과 병의원을 대상으로 AI 검색(ChatGPT·Perplexity·Google AI Overview·네이버 AI 검색)에서
정확한 진료 정보가 근거로 인용되도록 구조화 데이터·`llms.txt`·FAQ·메타데이터를 정리하고
월간 인용률을 측정하는 서비스의 소개 페이지입니다.

- 랜딩: https://clinic-geo.vercel.app/
- 샘플 리포트: https://clinic-geo.vercel.app/sample-report/
- 문의: wjdtpgns2025@gmail.com
- 운영: 테란디오(Terrandio) · 대표 정세훈 · 사업자등록번호 298-13-03109

## 구성

정적 HTML/CSS/JS만으로 동작하며 별도 빌드가 없습니다.

| 경로 | 설명 |
|---|---|
| `index.html` | 랜딩 페이지 (의료법 제56·57조 기준 안내, FAQ, 2단계 무료 진단 요청 폼) |
| `styles.css` | 랜딩 스타일 |
| `legal.css` | 개인정보처리방침·이용약관 문서 레이아웃 (styles.css 토큰 재사용) |
| `privacy.html` | 개인정보처리방침 (정적 사이트 처리 실태 반영, 시행일 2026-12-23) |
| `terms.html` | 서비스 이용약관 및 면책·의료법 안내 (시행일 2026-12-23) |
| `app.js` | 탭·아코디언·2단계 폼·스티키 CTA 등 상호작용 |
| `sample-report/` | 가상의 병원(강남 OO피부과의원)을 대상으로 만든 **예시** 진단 리포트 |
| `assets/fonts/` | Pretendard Variable 폰트 (SIL Open Font License) |
| `favicon.svg` | 사이트 아이콘 (의료 십자 마크 + 스카이블루 도트, `prefers-color-scheme: dark` 대응) |
| `logo-mark.svg` | 로고 마크 원본 SVG (`#17356B` 십자 + `#5B8DEE` 도트, 348×324). 헤더·푸터·법률 페이지·샘플 리포트에는 같은 모양을 인라인 SVG로 넣습니다. |

## 안내

- AI 검색 노출이나 환자 유입을 보장하지 않습니다.
- 의료광고 대행이 아닌 기술 최적화·모니터링 서비스이며, 치료 효과 보장·환자 경험담·타 기관 비교·인증·추천 표현을 사용하지 않습니다.
- 샘플 리포트의 병원명과 모든 수치는 가상의 예시 데이터입니다.
- 진단 요청 폼은 브라우저에서 요약 초안을 만들 뿐 서버로 전송하지 않습니다. 요약을 복사해 위 이메일로 보내주시면 됩니다.
