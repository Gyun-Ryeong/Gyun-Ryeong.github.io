# 김령균 포트폴리오

백엔드 개발자 김령균의 포트폴리오 사이트입니다.

- 사이트: https://gyun-ryeong.github.io/
- GitHub: https://github.com/Gyun-Ryeong

## 대표 프로젝트

| 프로젝트 | 설명 | 저장소 |
|---|---|---|
| flatmap_v2 | 성남시에서 경사가 낮고 안전한 길을 추천하는 보행 경로 서비스 (2인 팀) | [FlatMap_V2](https://github.com/Gyun-Ryeong/FlatMap_V2) |
| TriPlanner | 일정 · 날씨 알림 · AI 챗봇을 묶은 국내 여행 플래너 (3인 팀) | [TriPlanner](https://github.com/Gyun-Ryeong/TriPlanner) |

## 페이지 구성

```
index.html            메인 (소개 · 프로젝트 · 기술 · 연락처)
case-study.html       UI Case Study (flatmap_v2 UI 개선 사례 + 이 사이트의 UI 설계 근거)
assets/css/style.css  디자인 시스템 (색 · 타이포 · 간격 · 깊이 · 모션 토큰, 반응형)
assets/js/main.js     모바일 메뉴, 섹션 진행 표시, 스크롤 등장, 영상 · 설계 문서 모달
assets/img/           프로젝트 캡처 (사이트는 .webp)
assets/img/diagrams/  설계 문서: ERD · 유즈케이스 · 아키텍처 (flatmap_v2 3장, TriPlanner 5장)
assets/img/case/      UI Case Study 개선 전/후 캡처 4쌍
assets/video/         시연 영상 (.mp4, 자막 포함)
```

빌드 도구 없이 HTML · CSS · JavaScript로 만든 정적 사이트입니다.

## 로컬에서 보기

```
npx serve -l 4173 .
```

## 디자인 시스템 요약

| 항목 | 값 |
|---|---|
| Accent | `#2563EB` (hover `#1D4ED8`, pressed `#1E40AF`) |
| 색 비율 | Base 60 / Support 30 / Accent 10 |
| 타이포 | Display 40–56 · Heading 28–36 · Subheading 20 · Body 16 · Caption 13 |
| 간격 | 8px 배수 (8·16·24·32·48·64·96) |
| 깊이 | flat / raised / floating 3단계 |
| 모션 | 상태 150ms · 등장 600ms, `prefers-reduced-motion` 시 끔 |
| 대비 | 본문 · 버튼 · 링크 모두 4.5:1 이상 |

자세한 설계 근거는 사이트의 [UI Case Study](https://gyun-ryeong.github.io/case-study.html#rationale)에 있습니다.
