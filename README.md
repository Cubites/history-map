# 역사 지도 (History Map)

연도를 고르면 그 시기의 세계 지도가 나라 단위로 나타나고, 나라를 누르면 그 시기의 사건과 영향 관계를 보여주는 웹 서비스입니다.

- 사이트: https://cubites.github.io/history-map/
- 설계: [docs/DESIGN.md](docs/DESIGN.md)
- 데이터 추가 방법 (YAML, QGIS): [docs/DATA_GUIDE.md](docs/DATA_GUIDE.md)

## 개발

```bash
npm install
npm run check:data   # 데이터 검증만
npm run test:geo     # 지형 테스트(지점·빈 땅·겹침·사건 연결·선), 요약 15줄 — 사용법은 docs/guides/border.md 5.1
npm run build:data -- --war <전쟁 id>   # 전쟁 하나만 빌드 (--no-wars, --events-only도 됨)
npm run dev      # http://localhost:5173/history-map/
npm run build    # dist/ 생성
```

push하면 GitHub Actions가 빌드와 데이터 검증을 실행합니다. 저장소가 공개 상태일 때만 `main` 브랜치를 GitHub Pages로 배포합니다. 공개로 전환한 뒤 Settings → Pages → Source를 "GitHub Actions"로 한 번 설정해야 합니다.

## 제보

역사 데이터는 운영자가 직접 작성합니다. 오류나 누락은 GitHub Issue의 **역사 데이터 제보** 양식으로 알려 주세요. **증거 사료(서명과 권·쪽, 또는 기관 자료 링크)가 있는 제보만** 검토 후 반영합니다.

## 라이선스

- 소스 코드: [MIT](LICENSE)
- 역사 데이터(`data/`): [CC BY-NC-SA 4.0](data/LICENSE) — 위키백과를 출처로 쓴 생활상 블럭과 세계유산 설명글은 예외로 CC BY-SA 4.0([`data/LICENSE`](data/LICENSE))
- 기본 지도: [Natural Earth](https://www.naturalearthdata.com/) (퍼블릭 도메인)
- 유럽 행정구역 조각: [Natural Earth](https://www.naturalearthdata.com/) 1:10m Admin 1 – States, Provinces v5.1.2 (퍼블릭 도메인). 유럽 범위를 잘라 간략화하고, 해안을 1:50m·1:110m 육지에 맞춰 가공함(`data/base/fragments/`, `scripts/prep-fragments.mjs`). 유럽 나라 영토를 만들 때 이 현대 행정구역을 시대별로 묶으므로 그 영토는 근사임
- 근현대 국경 대조 자료: CShapes 2.0 — Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch, "Mapping the International System, 1886-2019: The CShapes 2.0 Dataset", Journal of Conflict Resolution 66(1), 2022, doi:10.1177/00220027211013563, https://icr.ethz.ch/data/cshapes/ (CC BY-NC-SA 4.0). 대조(`npm run compare:cshapes`)에만 썼고 도형은 이 저장소에 들어 있지 않음
- 경계 참고: 간쑤 서부(둔황·아커싸이·과저우·쑤베이)와 신장 동쪽 경계의 꼭짓점 일부는 [OpenStreetMap](https://www.openstreetmap.org/copyright) 행정 경계를 간략화해 참고함 (© OpenStreetMap contributors, ODbL)
