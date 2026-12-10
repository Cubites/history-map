# 기여자

증거 사료와 함께 제보해 주신 분들입니다. 제보 내용은 운영자가 사료를 확인한 뒤 직접 작성해 반영했습니다.

| 이름 | 제보 내용 | 반영 |
|------|-----------|------|

# 지도 자료 출처

| 자료 | 쓰임 | 이용 조건 |
|------|------|-----------|
| [Natural Earth](https://www.naturalearthdata.com/) | 해안선·육지(npm 패키지 world-atlas의 land·countries), 유럽 행정구역 조각(1:10m admin-1 v5.1.2), 선 기준선 검사용 강(1:10m rivers v5.1.2, `data/base/rivers/`) | 퍼블릭 도메인 |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | 국경 생성기의 손그림 선 일부의 꼭짓점: 허시 회랑 서쪽 끝(둔황·아커싸이·과저우·쑤베이 행정 경계), 중러 국경의 흑룡강·우수리강 일부, 실카강, 고르비차강, 흑룡강 하류, 돈강 등. OpenStreetMap의 행정 경계·물길을 허용 오차로 줄여(0.03°~2km) 좌표를 따 쓴 것이며, 선 자체가 아니라 그 간략화한 꼭짓점이 `scripts/geo/`에 들어 있음 | © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |

이 저장소의 영토 도형(`data/geo/`)은 위 자료를 참고해 손으로 그은 근사이며 정확한 국경이 아닙니다. OpenStreetMap에서 딴 선의 출처 설명은 해당 상수 위 주석에 있습니다.

# 생활상 글 출처

| 자료 | 쓰임 | 이용 조건 |
|------|------|-----------|
| [위키백과](https://www.wikipedia.org/) | 출처 칸에 위키백과 글 주소가 있는 생활상 블럭(`data/life/`)의 글. 그 글을 한국어로 번역·요약하고 다른 출처의 사실과 합쳐 고쳐 씀. 원문 주소는 블럭마다 출처 칸(화면의 '근거 자료')에 있음 | 위키백과 기여자, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ko) — 이 블럭들은 CC BY-SA 4.0으로 냄([`data/LICENSE`](data/LICENSE)의 예외) |

# 세계유산 설명글 출처

| 자료 | 쓰임 | 이용 조건 |
|------|------|-----------|
| [위키백과](https://www.wikipedia.org/) | 국가유산 모드 세계유산 설명글(`public/heritage/unesco.json`의 summary). 위키백과 글을 한국어로 번역·요약해 새로 씀(대부분의 사실은 위키백과 밖 열린 출처로도 확인). 원문 주소는 유산마다 summaryWiki 칸(화면에서는 근거 자료 아래 안내 줄)에 있음 | 위키백과 기여자, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ko) — 이 설명글은 CC BY-SA 4.0으로 냄([`data/LICENSE`](data/LICENSE)의 예외) |
