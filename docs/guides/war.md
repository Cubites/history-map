# 안내서: 전쟁 보기 작업 (`data/wars`)

> 대상: 전쟁 보기(날짜별 전선 스냅샷) 구현·독립 검토·반영 에이전트와 메인. 형식의 정식 설명은 `docs/DESIGN.md` §4.5와 `docs/DATA_GUIDE.md` §5.6, 스키마는 `src/schema/index.ts`(WarSchema~TheaterSchema), 계산은 `scripts/build-data/wars.ts`. 공통 기준(그리기 방식·파일 이름·정답표·생성기 목표·색·글체·달력)은 [standards.md](standards.md) 4·8절, 공통 함정은 [common-pitfalls.md](common-pitfalls.md).

## 1. 언제 쓰나, 흐름, 모델

전쟁 중 전선·점령 지역이 연 단위 영토로는 안 보이는 전쟁에 쓴다(6·25, 임진왜란, 세계 대전 등). 연 단위 국경이 틀렸으면 [border.md](border.md), 사건 글이면 [event.md](event.md).

```
메인: 지시문(운영자 결정·진영 설계·묶음 나눔) → 묶음마다 구현 에이전트 (Opus, 병렬 가능: 서로 다른 파일만 고침)
  → 구현 : 사본에서 전쟁 YAML + geojson + 생성 스크립트 → build:data(전쟁 오류 0) → 조각·도시 판정표 → 적용 묶음 + 결과 노트
  → 독립 검토 (Opus) : 새 사본에 적용, 스냅샷마다 전선 도시·강 5곳 이상 웹으로 대조 (수 km인지), wars.json 조각 점검
  → 반영 (구현 에이전트 또는 새 작은 에이전트) → 재검토 (처음 검토 에이전트, 고친 곳만) → 메인 적용·배포
```

모델: 구현·검토 모두 Opus. 측정(세계 대전): 구현 W1 1시간 35분·51만 토큰, W2 약 3시간·140~160만(보조 조사 4건 포함), W3 1시간 50분·50만; 독립 검토 25~30분·25~31만; 반영 20~60분; 재검토 5~9분. 첫 `build:data`는 캐시가 없으면 약 18분이라 원본 `.cache`를 사본에 복사한다.

## 2. 고칠 파일과 진입점

| 무엇 | 어디 |
|---|---|
| 전쟁 정의 | `data/wars/<파일>.yaml` — 한국사는 `imjin-war.yaml`처럼 이름만, 다른 권역은 `<머리글자>-<두 자리 수>-<이름>.yaml`(`eu-02-world-war-1.yaml`). 머리글자는 `src/schema/regions.ts`의 `STORY_FILE_PREFIXES`에 있어야 함 |
| 손으로 그린 점령 지역 | `data/wars/<전쟁 id>/<날짜>-<진영>.geojson`(전역이 여럿이면 `data/wars/<전쟁 id>/<전역 id>/…`), 표준 이름은 standards.md 8절(EPSG:4326, 바다로 넉넉히 나가게; 빌드가 해안선으로 자름) |
| 사건에서 전쟁 보기로 | `data/events/*.yaml`의 사건에 `front: { war: 전쟁id, theater: 전역id, date: YYYY-MM-DD }` 한 줄. `date`는 스냅샷 날짜와 정확히 같아야 함 |
| 빌드 출력(손대지 않음) | `public/data/wars.json`(전쟁 목록·진영·전투) + `public/data/wars/<전쟁id>.json`(점령 지역 도형, 전쟁 보기를 열 때만 받음) |
| 생성 스크립트 | 저장소 `scripts/wars/`. **`npm run gen:wars`** 한 명령이 `world-war-1` → `europe` → `asia-pacific` → `overview` → `sino-japanese-war` → `russo-japanese-war` → `chinese-civil-war` → `spanish-civil-war` → `balkan-wars` → `american-civil-war` → `napoleonic-wars` → `mongol-conquests` → `ming-qing-transition` → `seven-years-war` → `franco-prussian-war` 차례로 다시 만든다(앞 결과를 뒤가 읽으므로 순서 고정, 청일·러일 전쟁·국공 내전·스페인 내전·발칸 전쟁·남북 전쟁·나폴레옹 전쟁·몽골의 정복 전쟁·명청 교체 전쟁·7년 전쟁·프로이센-프랑스 전쟁은 앞 결과를 읽지 않음). 공통 코드는 `engine.mjs`(저장소 경로·나라 영토·도형 연산·반올림·geojson/YAML 쓰기. 뒤 권역이 늘린 나라는 원래 권역 모양 `data/geo/home/<id>.geojson`을 읽고, `build:data`의 전쟁 장면도 같다: `scripts/geo/engine.mjs` '앞 권역 나라 늘리기'), 전쟁별은 `world-war-1/`(경유점 `fronts.mjs` + 장면·생성 `gen.mjs`), `world-war-2/europe/`(`fronts*.mjs` 경유점, `spec*.mjs` 장면, `colonies.mjs`, `wikicache.json` 위키 좌표, `gen.mjs`), `world-war-2/asia-pacific/gen.mjs`, `world-war-2/overview/`(`spec.mjs`·`geom.mjs`·`colonies39.mjs`·`gen.mjs`), `sino-japanese-war/gen.mjs`(청일 전쟁: 조선 안은 길을 따른 회랑, 청 땅은 전선 경유점 다각형 ∩ 그해 청 영토. 지명 좌표는 파일 안에 출처와 함께), `russo-japanese-war/gen.mjs`(러일 전쟁, 전역 둘이라 `<전역>/` 아래에 씀: 대한제국 안은 길을 따른 회랑, 만주는 랴오허 동쪽 ∩ (그해 청 영토 + 간도 귀속 논쟁 지역)을 러시아군 점령 지역으로 두고 그 위에 전선 경유점 다각형의 일본군 점령지, 사할린은 타타르 해협 가운데 선 동쪽 다각형(빌드가 해안선으로 자름)이고 러시아 진영은 해협 서쪽 대륙의 그해 러시아 영토), `chinese-civil-war/gen.mjs`(국공 내전: 바탕은 그해 중국 땅(1948년까지 roc, 1949년부터 prc + roc)에서 티베트·신장(`data/base/fragments/china.topo.json`의 시짱·신장 조각과 남쪽 띠)을 뺀 것을 전역 범위 + 빌드 여백 상자로 자른 것, 공산당 진영은 장면마다 해방구 경유점 다각형 ∩ 바탕에서 국민당이 쥔 도시(원)·철도(회랑)를 빼고 뤼다를 더한 것(1949-10-01·1950-05-01은 국민당 쪽 서남·화남과 섬을 다각형으로 적고 그 나머지), 국민당 진영은 바탕 − 공산당이라 두 진영이 겹치지 않음), `spanish-civil-war/gen.mjs`(스페인 내전: 바탕은 그해 `spain` + `spanish-morocco` 영토(상자로 자르지 않음), 공화파 진영은 장면마다 공화파 지대 경유점 다각형 ∩ 바탕에서 그 안에서 버틴 국민파 거점(원·회랑)을 뺀 것, 국민파 진영은 바탕 − 공화파라 두 진영이 겹치지 않음. 공화파 땅이 없는 1939-04-01 장면은 국민파 파일 하나만 씀), `balkan-wars/gen.mjs`(제1차·제2차 발칸 전쟁 두 전쟁 보기를 함께 만들고(2026-12-11 한 전쟁의 전역 둘을 나눔, 생성기 이름은 그대로) 전역 폴더 `first-balkan-war/first/`·`second-balkan-war/second/` 아래에 씀: 바탕은 장면 해 replaces 나라 영토의 합 ∩ 전역 범위 + 빌드 여백 상자, 진영은 나라마다 하나. 장면마다 점령선 경유점 다각형을 [진영, 도형] 층으로 차례로 칠해 뒤 층이 앞을 덮고, 층이 덮지 않은 땅은 처음 주인(1차 전쟁은 1912년 영토의 나라, 2차 전쟁은 1차 전쟁 끝 결과)의 진영이라 진영끼리 겹치지 않음. 1차 전쟁 층은 1912년 오스만 땅 안에만, 2차 전쟁 층은 처음 모습의 불가리아·세르비아 땅 안에만 올리고, 포위된 요새는 반지름 6km 원, 블로러 임시 정부 지대와 런던 조약 뒤 알바니아는 비움), `american-civil-war/gen.mjs`(남북 전쟁: 바탕은 `usa` 영토 ∩ 전역 범위 + 빌드 여백 상자이고 모든 장면이 같음(`usa`는 1853~1867년 한 버전). 남부 연합 진영은 탈퇴한 열한 주의 주 조각(`data/base/fragments`의 americas `US-xx`, `scripts/geo/lib.mjs`의 `loadFragments`로 읽기만 함)과 인디언 준주에서 시작해 장면마다 연방군이 쥔 땅(경유점 다각형·요새 원·미시시피강 띠)을 빼고 남부군이 쥔 땅을 더한 층, 연방 진영은 바탕 − 남부 연합이라 두 진영이 겹치지 않음. 주 조각이 덮지 않은 남부 해안 실오라기는 남부 연합에 넣고, 1km² 미만 부스러기는 맞은편 진영에 넘김), `napoleonic-wars/`(프랑스 혁명 전쟁·나폴레옹 전쟁 두 전쟁 보기를 함께 만들고(2026-12-11 나눔, 생성기 이름은 그대로) 전역 폴더 `french-revolutionary-wars/revolution/`·`napoleonic-wars/empire/` 아래에 씀: 1차 대전처럼 진영 본토는 YAML의 entities(그 해 나라 영토)로 칠하고, 생성기는 장면마다 남의 땅을 실제로 군이 쥔 곳과 연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅만 진영별 한 덩어리로 만든다. 도형은 경유점 다각형(장면은 `revolution.mjs`·`empire.mjs`, 지명 좌표는 `places.mjs`, 도우미는 `lib.mjs`) ∩ 칠하려는 나라의 그 해 영토이고, 이집트는 오스만 제국 전체 모양(home이 아닌 `data/geo/ottoman.geojson`) ∩ 나일강 삼각주·골짜기 띠, 포위되어 버틴 요새는 원 구멍이며, 한 장면의 진영 덩어리끼리는 겹치지 않게 빼고 1km² 미만 조각은 버림), `mongol-conquests/`(몽골의 정복 전쟁, 전역 셋이라 `<전역>/` 아래에 씀: 나폴레옹 전쟁처럼 진영 본토는 YAML의 entities(그 해 나라 영토, 몽골 진영은 1270년까지 `mongol-empire`·1271년부터 `yuan`)로 칠하고, 생성기는 장면마다 군이 실제로 쥔 남의 땅과 연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅만 진영별 한 덩어리로 만든다. 도형은 경유점 다각형 ∩ 칠하려는 나라의 그 해 영토이고(장면과 그 전역 지명 좌표는 전역마다 `jin-xixia.mjs`·`west.mjs`·`song.mjs`, 도우미는 `lib.mjs`, 전역 목록은 `gen.mjs`의 THEATERS), 금이 끝난 1234년 장면의 금 땅은 1233년 `jin` 영토 ∩ 채주 둘레 원. west 전역은 장면이 칠하는 home 판에 트란스옥시아나·호라산·이란이 없어서 몽골 진영을 entities 없이 `mongol-empire` 전체 모양(home이 아닌 `data/geo/mongol-empire.geojson`, `lib.mjs`의 `Tfull`)을 빌드 상자로 자른 geojson으로 칠하고 그 위에 볼가 불가리아·랴잔·쿠만·루스 동부·헝가리 동부 점령을 더하며, 호라즘 진영은 entities(home)에 전체 모양에만 있는 땅을 geojson으로 더하고, 아바스 칼리프국이 끝난 1258년 장면의 아바스 땅은 1257년 영토에서 바그다드 둘레를 뺀 것. song 전역은 `song`이 1127~1279년 한 판이라 장면마다 몽골(원)이 쥔 쓰촨 북부·서부·샹양 둘레·창장강 유역(1276)을 그 해 `song` 영토에서 떼어 몽골 진영 geojson으로 덮고, 송이 끝난 1279년 장면은 `yuan`만 칠하고 송은 애산 거점으로 둠. 1km² 미만 조각은 버림), `ming-qing-transition/`(명·후금 전쟁·청의 중국 정복 두 전쟁 보기를 함께 만들고(2026-12-11 명청 교체 전쟁을 나눔, 생성기 이름은 그대로) 전역 폴더 `ming-hugeum-war/liaodong/`·`qing-conquest-of-china/conquest/` 아래에 씀: 몽골의 정복 전쟁처럼 후금·청·명 진영 본토는 YAML의 entities(그 해 나라 영토, 후금·청 진영은 1635년까지 `hugeum`·1636년부터 `qing`)로 칠하고, 생성기는 장면마다 군이 실제로 쥔 남의 땅과 연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅만 진영별 한 덩어리로 만든다. 대순·대서·남명은 땅 없는 항목이라 장악 지역 전부를 생성기가 만든다. 도형은 경유점 다각형 ∩ 그 땅 주인 나라의 그 해 영토이고(장면과 그 전역 지명 좌표는 전역마다 `liaodong.mjs`·`conquest.mjs`, 도우미는 `lib.mjs`, 전역 목록은 `gen.mjs`의 THEATERS), liaodong 전역은 1619년 장면의 후금 진영을 entities 대신 `hugeum` 1619 영토에서 아직 병합 전인 예허(쓰핑·리수 둘레 어림 다각형)를 빼고 `ming` 1619 영토 가운데 요동 변장 바깥(허투알라·사르후 쪽 건주 여진 땅)을 더한 geojson으로 칠하며(그래서 YAML에서 `hugeum`을 `replaces`·`whole`에 넣음, 1621·1626년 장면은 entities 그대로), 1642년 장면에 `ming` 1642 영토 가운데 영원 북쪽 요서를 청 진영으로 덮는다. conquest 전역은 연 단위 `qing` 1644~1682 판이 이미 중국 전체(전쟁 뒤 모습)라 YAML에서 `qing`을 `replaces`·`whole`에 넣고 청 진영도 entities 없이 geojson으로만 칠한다: 1644-04-25 장면은 1643년 `ming`·`qing` 판으로 명·청 땅을 만들고, 그 뒤 장면은 청 = 그 해 `qing` 영토 − (대순·대서·남명·빈 땅)이라 진영끼리 겹치지 않으며, 어느 진영도 칠하지 않은 땅(1647·1650년 쓰촨 분지 가운데, 1647년 윈난 동부)은 빈 땅으로 보인다. 1650·1659년 장면의 윈난·구이저우·광시·광둥 서부 땅은 행정구역 조각(`data/base/fragments/china`, `scripts/geo/lib.mjs`의 `loadFragments`로 읽기만 함)을 '넉넉한 상자 − 이웃 성 조각'으로 써서 국경·해안 쪽 부스러기가 같은 진영에 붙게 하고, 1662년 장면의 정씨 타이완 서남부는 연 단위 영토가 없어 Natural Earth 나라 경계(`engine.mjs`의 `countryTable`) Taiwan ∩ 다각형이다. 장면마다 청 이름표는 `labelAs`로 청 땅 안에 옮긴다. 1km² 미만 조각은 버림), `seven-years-war/`(7년 전쟁, 전역 셋이라 `<전역>/` 아래에 씀: 나폴레옹 전쟁처럼 진영 본토는 YAML의 entities(그 해 나라 영토, 오스트리아 진영은 합스부르크 군주국·신성 로마 제국(1757-01-17 제국 전쟁 선포부터)·스웨덴)로 칠하고, 생성기는 장면마다 군이 실제로 쥔 남의 땅과 연 단위 영토(그해 말 모습)가 장면 날짜와 어긋나는 땅만 진영별 한 덩어리로 만든다. 도형은 경유점 다각형 ∩ 그 땅 주인 나라의 그 해 영토이고(장면과 그 전역 지명 좌표는 전역마다 `europe.mjs`·`north-america.mjs`·`india.mjs`, 도우미는 `lib.mjs`, 전역 목록은 `gen.mjs`의 THEATERS), europe 전역은 `prussia`·`holy-roman-empire`가 1742~1772(1742~1793) 한 판이라 모든 장면이 같은 영토를 쓴다. 신성 로마 제국 묶음 안에 따로 없는 작센 선제후국(작센주 조각 `data/base/fragments/europe`의 `DE-SN` + 주 밖 작센 땅 어림 다각형, `scripts/geo/lib.mjs`의 `loadFragments`로 읽기만 함)·하노버 선제후국과 브라운슈바이크(어림 다각형, 힐데스하임 주교령은 뺌)·헤센-카셀(어림 다각형)을 그해 `holy-roman-empire` 영토에서 떼어 프로이센 쪽(프랑스군이 점령한 동안은 프랑스 쪽)으로 덮고, 슐레지엔·작센·포메른·동프로이센·라인강 하류의 점령지는 `prussia` 영토 ∩ 경유점 다각형이다. 1763-02-15 장면은 점령 도형 없이 entities만 칠한다. north-america 전역은 영국 식민지 항목 안의 프랑스 요새 땅(1754·1757 `province-of-pennsylvania` 서부의 오하이오강 상류, `province-of-new-york`의 샹플랭호·조지호 길목, 1762 `newfoundland`의 세인트존스 둘레), `new-france-canada` 안의 영국 점령지(1759 퀘벡·나이아가라 둘레, 1762 캐나다 전체), 1762년 `french-louisiana`의 1761 판 − 1762 판(퐁텐블로 밀약 전의 미시시피강 서쪽), `cuba-captaincy-general`의 아바나 둘레를 그 항목의 그 해 영토 ∩ 경유점 다각형·회랑·원으로 만든다. india 전역은 회사 땅만 칠하는데 `company-india` 도형이 1765년부터라, 영국 회사 땅(캘커타·찬데르나고르·24개 파르가나·마드라스·포트 세인트 데이비드·마술리파트남)과 프랑스 쪽 땅(1757 북부 시르카르, 진지 요새, 1758~1760 포트 세인트 데이비드)을 원·경유점 다각형 ∩ 그 해 `bengal-nawabs`·`carnatic-nawab`·`hyderabad-state`·`french-india` 영토의 합(육지 바탕)으로 만들고, 1761 장면에서는 `french-india`의 퐁디셰리·카리칼을 영국 쪽으로 덮는다. 한 장면의 진영 덩어리끼리 1km² 넘게 겹치면 생성기가 멈추고, 1km² 미만 조각은 버림), `franco-prussian-war/`(프로이센-프랑스 전쟁, 전역 하나지만 `<전역>/` 아래에 씀: 나폴레옹 전쟁처럼 두 진영 본토는 YAML의 entities(그 해 나라 영토, 독일 진영은 1870년 장면에 `north-german-confederation`·`south-german-states`, 1871년 장면에 `german-empire`)로 칠하고, 생성기는 장면마다 독일군이 실제로 쥔 프랑스 땅만 경유점 다각형 ∩ 그 해 `france` 영토 − 버틴 요새 원(메스·스트라스부르·파리·벨포르 등)으로 만든다(장면과 지명 좌표는 `france.mjs`·`places.mjs`, 도우미는 `lib.mjs`). 1871-01-28 장면은 알자스-로렌이 이미 `german-empire` 영토라 아직 버틴 비치 요새만 프랑스 진영 원으로 덮고, 1871-05-10 장면은 가조약 3조가 남긴 점령 범위를 프랑스 데파르트망 조각(`data/base/fragments/europe`의 `FR-xx`, `scripts/geo/lib.mjs`의 `loadFragments`로 읽기만 함)과 센강 강가 도시 경유점으로 잘라 휴전 때 점령지와 겹친다. 1km² 넘게 겹치면 멈추고 1km² 미만 조각은 버림). 옵션: `npm run gen:wars -- [저장소 경로] [--out 폴더] [--only world-war-1,europe,asia-pacific,overview,sino-japanese-war,russo-japanese-war,chinese-civil-war,spanish-civil-war,balkan-wars,american-civil-war,napoleonic-wars,mongol-conquests,ming-qing-transition,seven-years-war,franco-prussian-war]`(`world-war-2`는 europe·asia-pacific·overview 셋. overview는 europe·asia-pacific이 만든 YAML·geojson을 읽으니 따로 돌릴 때도 그 뒤에 돌린다). `--out`은 `data/wars` 대신 `<폴더>/data/wars`에 쓴다(test:geo의 gen 검사가 씀, 저장소는 안 건드림). 같은 입력이면 YAML·geojson을 **바이트까지 같게** 다시 만든다(전체 약 3분: 1차 대전 7초·europe 2분·asia-pacific 10초·overview 40초). 생성기가 쓰는 파일은 `ww1/`·`ww2-europe/`·`ww2-asia/`·`ww2-overview/`의 geojson과 `eu-02-world-war-2.yaml`(머리·europe 전역·overview 전역, 손으로 쓴 asia-pacific 전역은 그대로 둠)이고, `eu-02-world-war-1.yaml`은 손으로 쓴 파일이다. `npm run test:geo -- --only gen`(또는 `--ci`)이 이 결과와 `data/wars` 파일을 바이트로 견주고, 입력(`data/geo`·`data/wars`·`scripts/wars` 등)이 지난 성공과 같으면 건너뛴다 |

YAML 뼈대(실제 파일은 `data/wars/eu-02-world-war-2.yaml` 머리를 본다):

```yaml
id: world-war-2
name: 제2차 세계 대전
calendar: gregorian            # 날짜의 달력: lunar(음력)·julian(율리우스력)·gregorian(양력). name 다음 줄에 늘 적는다
factions:                      # 진영: 지도에서 한 색. entity = 색·이름표·클릭 대상 대표 나라
  - { id: allies, name: 연합국, entity: uk, color: "#4a72b8" }
participants:                  # 참전국. 편을 바꾼 나라는 기간을 나눠 두 번
  - { entity: italy, faction: axis, from: 1940-06-10, to: 1943-09-08 }
theaters:                      # 같은 시기에 여러 지역이면 한 전쟁의 전역, 기간이 겹치지 않으면 다른 전쟁 보기(3절)
  - id: europe
    name: 유럽·북아프리카
    region: japan              # 선택: 전쟁 파일 권역과 다른 필터에 보이게 (아시아·태평양)
    replaces: [france, poland] # 전쟁 보기에서 영토 대신 진영 색으로 칠할 나라
    marker: [8.0, 50.2]        # 평소 지도의 전쟁 표시 위치
    bounds: [[-6, 35], [46, 61]]   # 확대 범위 [[서,남],[동,북]] (경도 ≤180)
    simplify: 4                # 선택: 장면 도형 단순화 허용 오차(km). 한 장면의 진영 덩어리를 한 토폴로지로 묶어 줄임(맞닿은 경계는 같이 줄어 틈·겹침 없음). 세계 개관처럼 거친 전역용. 4km에 크기 약 35~45%
    hideMarker: true           # 선택: 평소 지도에 전쟁 표시를 두지 않음(전쟁 보기 안의 전역 버튼으로만 들어감). wars.json에는 true일 때만 나감
    battles: [ { name: 마른 전투, at: [3.38, 49.02], date: 1914-09-05, winner: entente, summary: "…했습니다." } ]
    snapshots:
      - date: 1914-09-05
        title: …
        summary: "2~3문장, '~했습니다' 꼴"
        areas:                 # 뒤에 적은 지역이 앞 지역을 덮는다
          - { faction: entente, entities: [france] }
          - { faction: central, geojson: world-war-1/1914-09-05-central.geojson }
        arrows: [ { faction: entente, path: [[…],[…]], label: … } ]
        holds: [ { name: 웨이크, at: [166.6, 19.3], faction: japan } ]   # 육지 자료에 없는 섬·포위된 거점
        labelAs: [ { entity: german-empire, instead: [weimar-republic] } ]   # 선택: 장면 때 있던 나라의 이름표로 바꿔 달기(연 단위 영토가 전쟁 뒤 모습일 때)
```

빌드 동작(wars.ts, 화면 코드에서 찾지 말 것): 진영마다 점령 지역을 한 덩어리로 합침 · 손그림 geojson은 **먼저 칠한 지역 안에서는 그 지역의 해안선으로, 밖은 육지로** 자름 · 반올림 뒤 넓이 0 조각은 뺌 · 진영 덩어리는 전역 `bounds` + 폭의 1/4 여백으로 자름 · 전역 `simplify`가 있으면 그다음 진영 덩어리를 함께 줄임(경계 꼭짓점 맞추기 → 토폴로지 → arc마다 더글러스-포이커 → 퇴화 고리 빼기 → 남은 겹침은 뒤 진영이 이김; 이름표도 줄인 도형으로) · 이름표는 그 나라 자기 영토에 두되 전역 범위 밖이면 진영 지역 안쪽 · 전쟁 중 생긴 점령 항목은 경계·이름표를 뺌 · 강조선은 다른 진영이 덮은 곳을 뺀 화면의 바깥선.

## 3. 기준 (승인된 것만)

- **고칠지는 끝 기준으로 정한다**: 전쟁 지점 30km 기준과 검토 범위는 [standards.md](standards.md) 2절.

- **전쟁 보기와 전역 나누기 (운영자 승인 2026-12-11)**: 기간이 겹치지 않으면 다른 전쟁 보기, 같은 시기에 여러 지역이면 한 전쟁의 전역. 연관성이 커도 겹치지 않는 사건이면 나눈다(제2차 세계 대전의 유럽·아시아-태평양은 전역, 프랑스 혁명 전쟁 1792~1802와 나폴레옹 전쟁 1803~1815, 제1·2차 발칸 전쟁, 명·후금 전쟁 1618~1642와 청의 중국 정복 1644~1662는 다른 전쟁 보기). 시기로 나눈 전역은 목록에서 첫 전역만 열리고, 지도가 멈출 때 화면 가운데로 전역을 바꾸는 동작(`WorldMap.tsx`의 `followTheater`)이 범위가 겹치는 두 전역 사이를 오가게 한다. 나눌 때는 전역 id를 그대로 두고 geojson 폴더만 `<새 전쟁 id>/<전역>/`로 옮기면 사건 `front`·지점 정답표의 `theater` 칸과 생성기 장면 파일이 그대로 쓰인다. 배포된 옛 공유 주소(`war=balkan-wars&theater=second` 등)는 `useAppStore.ts`의 `SPLIT_WARS`가 새 전쟁으로 연다.
- **흐름 보기 (2026-12-12, 첫 예 `eu-m4-crusades.yaml` 십자군 원정)**: 전쟁이 아닌 이동·확산은 같은 전쟁 YAML에 `kind: flow`를 적고 진영 땅을 칠하지 않는다(`replaces`·`areas`·`split` 없이 장면마다 `holds`만, 경로는 `routes`). 화면은 지도 아이콘이 굽은 화살표·'흐름 보기', 전쟁사 목록에 '흐름 ·'이 붙는 것만 다르다. 칠한 땅이 없어 정답표(`data/tests/places/war-*.yaml`)·생성기는 없다. 시기가 떨어진 여러 차례(1·2·3·4차)도 칠하기가 없으므로 전역 하나에 장면으로 잇는다(지난 경로는 화면이 3년 뒤 숨김). 차례 사이 빈 해에는 평소 지도 아이콘이 뜨지 않게 전역에 `active: [[첫해, 끝해], …]`를 적는다(전쟁사 목록·전쟁 보기 기간은 그대로). 여러 권역 목록에 보이게 하려면 전역에 `regions: [middle-east]`처럼 더할 권역을 적는다(`region`·파일 권역에 더해짐, 전쟁 보기에도 쓸 수 있음). 좌표·날짜는 `npm run test:geo -- --only flow-routes`로 본다(경로 지점·전투·거점 이름을 사건 places·다른 전쟁 지명과 맞춰 30km 넘으면 실패, 경로 날짜 역행·바다 지점도 실패. 같은 이름 다른 곳은 `data/tests/allow/flow-routes.yaml`에 이유와 함께).
- **세계 대전 운영자 결정(2026-10-12)**: 1차 대전은 유럽 전역 하나, 2차 대전은 유럽·북아프리카 + 아시아·태평양(1937-07-07 루거우차오부터), **핵심 국면만**(장면 12 / 16 / 12), **실제 전선 지도에 가깝게(수 km)**. 비시 프랑스는 추축 색, 이탈리아는 1940-06-10 참전 전에는 칠하지 않음.
- **2차 대전 진영 id 고정**: `allies`(entity `uk`), `axis`(`nazi-germany`), `soviet`(`soviet-union`, 독소 불가침 시기와 동부 전선을 따로 보이려 연합국과 분리), `japan`(`japan`), `china`(`roc`). 색은 #4a72b8 · #62666e · #c2453b · #c77a9e · #d9a43a.
- **전쟁 보기는 날짜별 실제 점령을 그린다**(연 단위 국경의 '원정은 칠하지 않음'과 다름). 다만 참전 전 중립 기간은 칠하지 않고(평소 영토로 보임), `replaces`에는 1차 대전처럼 연 단위 영토가 전쟁 뒤 모습인 나라·점령지 항목만 넣는다.
- 날짜·달력: [standards.md](standards.md) 4절(출처 달력 그대로, `YYYY-MM-DD`, 날이 없으면 `00`). **`calendar:`는 전쟁 YAML의 `name:` 다음 줄에 명시**한다(한국 전근대 `lunar`, 유럽 1582년 전 `julian`, 그 밖 `gregorian`; 빠지면 빌드가 이 규칙으로 채우지만 적는다). 화면은 연도가 있는 날짜 뒤에 `(음력)`·`(율리우스력)`을 붙이므로 **전쟁 이름에 "(날짜는 음력)"을 쓰지 않는다**. 빌드가 모든 날짜(장면·전투·진군로 지점·참전 기간·사건 `front.date`)를 그 달력으로 검사한다(음력은 월 01~12·일 01~30, 율리우스·그레고리는 실제 달 길이). 세계 대전 둘의 YAML 머리는 생성기(`scripts/wars/world-war-2/europe/gen.mjs`)가 쓰므로 거기서 고친다.
- 스냅샷당 화살표 2~5개, 전투는 전역마다 15~30개(summary 한두 문장, 교과서·개설서에 나오는 것), 진군로는 꼭 필요할 때만. 글체는 standards.md 8절, 책 『』, 표기는 저장소 기존 표기(리비우(렘베르크)처럼 병기).
- 정밀도: 서부 전선 참호선은 10~20km 간격 경유점, 경유점은 실제 위치(OSM·위키백과 좌표) 5km 안, 강을 따라가는 전선은 강줄기에 맞춤. 바다 쪽은 **넉넉히 바깥으로**(해안 쪽 가장자리가 해안선 안쪽에 머물면 가는 띠가 남음).
- 공개 전선 GIS 자료는 라이선스가 저장소(데이터 CC BY-NC-SA, 출처 표기)와 맞을 때만, 불분명하면 경유점 방식. CShapes 좌표는 저장소에 넣지 않음. 출처는 `CREDITS.md`/README.
- 연합국 식민지(동남아·태평양)는 1941-12-08 장면부터 칠함, 타이는 1942년부터 일본 진영 색, 몽강은 1937-12-13부터 일본 쪽(W3-②③, 검토 반영).

## 4. 되풀이하지 말 것 (W1~W3 검토 지적)

- **선 위의 도시**: 전선이 지나는 도시는 경유점을 2~5km 바깥으로 옮겨 어느 진영인지 분명히(플젠·린츠·트루아·오를레앙, 즐로빈·크로스노). 도시 판정표를 스냅샷×도시로 만들어 기대값과 대조한다(W1 판정 422줄 중 '맞음' 360).
- **빠진 점령지**: 동아나톨리아 러시아 점령(1914~1916), 툴라 돌출부, 포즈난·슈나이데뮐·글로가우 같은 포위지, 몽강, 필리핀 잔존 지역. 포위·고립 거점은 `holds`나 포위 다각형으로.
- **움직이는 전선을 한 날짜로 끊은 구간**과 이름 없는 점 사이 어림은 가장 오차가 크다 → 결과 노트 '검토에서 먼저 볼 곳'에 구간·오차 km를 적고, 가능하면 이름 붙은 경유점으로 채운다.
- **진영 덩어리 하나로**: 나라 영토(entities) 위에 geojson을 여러 겹 덮으면 빌드의 polyclip-ts가 해안·경계의 가는 조각에서 깨진다. W2는 스냅샷·진영마다 한 덩어리 geojson(48개, 3.7MB)으로 만들었다. 반올림 뒤 자기 접촉이 생긴 링은 자기 자신과 합집합을 3번 반복해 정리(W3 `round`).
- **육지 자료에 없는 섬**(Natural Earth 50m: 람페두사·레로스·예니칼레·웨이크·미드웨이·마킨 등)은 칠할 수 없다 → `holds`.
- **'칠하지 않음' 층이 없다**: 항목이 잘못 덮은 땅(예전 `roc`의 마카오·통킹)을 전쟁 보기에서 지울 수 없다. 저장소 국경 문제는 전쟁 보기 geojson으로 때우지 말고 국경 FIX 후보로 올리고, 우회 파일에는 표시한다(윈난 서부를 때우던 `ww2-asia/yunnan-west.geojson`은 세션 K에서 중화민국 국경을 고치고 지웠다).
- **좌표 자릿수**: 빌드는 나라 영토 좌표를 소수 넷째 자리로 반올림한다. 손그림 geojson이 나라 국경과 같은 선을 다섯째 자리로 쓰면 몇 m 차이로 엇갈려 polyclip이 깨질 수 있다(세션 K, 1942-06-07 장면). 국경에 맞출 때는 손그림을 넷째 자리로 줄이거나 선을 조금 떨어뜨린다.
- **가는 띠·넓이 0 조각**: 해안 앞에 앞 지역이 띠로 남아 강조선이 해안을 따라 그려진다. 빌드 뒤 `wars.json`에서 스냅샷×진영 조각 수·넓이를 뽑아 점검.
- **국경을 고쳐도 geojson은 따라오지 않는다**(나라 영토를 깔고 만든 덩어리라). 국경 단계 뒤에는 `npm run gen:geo` → `npm run gen:wars`(w1 1차 대전 → w2 유럽 → w3 아시아·태평양 → w4 세계 개관 → 청일 전쟁 → 러일 전쟁 → 국공 내전 → 스페인 내전 → 발칸 전쟁 → 남북 전쟁 → 나폴레옹 전쟁 → 몽골의 정복 전쟁 → 명청 교체 전쟁 → 7년 전쟁 → 프로이센-프랑스 전쟁, w4가 w2·w3 결과를 읽음, 청일·러일 전쟁·국공 내전·스페인 내전·발칸 전쟁·남북 전쟁·나폴레옹 전쟁·몽골의 정복 전쟁·명청 교체 전쟁·7년 전쟁·프로이센-프랑스 전쟁은 앞 결과를 읽지 않음) → `npm run test:geo -- --only gen`(전쟁 파일이 생성 결과와 바이트까지 같은지) → **한 커밋**으로 묶는다. 이 순서에 낡은 전쟁 재빌드와 `test:geo`까지 붙여 한 명령으로 돌리는 것이 `npm run finish:border`([border.md](border.md) 5절)다. `areas`의 `entities: [...]`는 빌드가 영토를 그때그때 읽어 저절로 따라오고, `geojson:`만 다시 만들어야 한다(예: 1차 대전 러시아 제국, 2차 대전 아시아·태평양의 소련·중화민국은 `entities`라 자동, 2차 대전 유럽과 세계 개관은 전부 geojson). 세션 M2에서 이렇게 한 번 다시 만들었다(투르크메니스탄 남단·이란·아프가니스탄·동파미르·중화민국 서남 국경·홍콩·마카오). 세션 N1(악사이친 서부·압록강·두만강·요하 선을 고친 뒤)에 다시 돌렸더니 세계 개관 중화민국 진영 6장면에 악사이친 서부(+13,608 km²)만 더해지고 나머지 176개는 바이트까지 같았다. 세션 N1 때는 압록강·두만강·요하 선이 어떤 전쟁 도형에도 닿지 않았다. 청일·러일 전쟁 생성기는 그해 청 영토와 겹쳐 만들므로(`scripts/wars/sino-japanese-war/gen.mjs`·`russo-japanese-war/gen.mjs`) 압록강·요하 선을 고치면 다시 만들어진다. 러일 전쟁은 관둥주(러시아·일본)·간도 귀속 논쟁 지역(`gando-disputed`)과 연해주 쪽 러시아 국경이 그해 영토에서 오므로 그 선을 고쳐도 다시 만든다(사할린 일본 도형은 손으로 둔 타타르 해협 선 다각형이고 러시아 도형은 그것을 뺀 대륙이라 북위 50도 선은 결과에 닿지 않는다). 국공 내전 생성기는 그해 `roc`·`prc` 영토를 바탕으로 쓰므로 중국 바깥 국경(몽골·소련·한반도·인도차이나 쪽)과 타이완·하이난 등 섬 모양을 고치면 다시 만들어지고, 티베트·신장 경계는 `data/base/fragments/china.topo.json`의 성 조각에서 온다. 스페인 내전 생성기는 그해 `spain`·`spanish-morocco` 영토를 바탕으로 쓰므로 스페인 국경·해안이나 스페인령 모로코 모양을 고치면 다시 만들어진다. 발칸 전쟁 생성기는 1912·1913년 `ottoman`·`serbia`·`montenegro`·`greece`·`bulgaria`·`albania`·`romania` 영토를 바탕과 층 거름에 쓰므로 발칸반도·에게해 섬·트라키아의 이 나라들 국경을 고치면 다시 만들어진다. 남북 전쟁 생성기는 장면 해(1861~1865)의 `usa` 영토와 미국 주 조각(`data/base/fragments`)을 쓰므로 미국 남부·멕시코 국경·멕시코만과 대서양 해안, 또는 주 조각을 고치면 다시 만들어진다. 나폴레옹 전쟁 생성기는 장면 해의 프랑스·사르데냐·신성 로마 제국·합스부르크 군주국·오스트리아·프로이센·러시아·스페인·베네치아·치살피나·리구리아·이탈리아 왕국·라인 동맹·바르샤바 공국·스위스·토스카나·스웨덴·네덜란드·룩셈부르크·독일 연방 국가들(1814) 영토와 오스만 제국 전체 모양(이집트)을 점령 도형의 거름으로 쓰므로 이 나라들의 국경·해안을 고치면 다시 만들어진다(진영 본토는 entities라 저절로 따라옴). 몽골의 정복 전쟁 생성기는 장면 해의 금(1211·1227·1233) 영토를 점령 도형의 거름으로 쓰므로 금의 국경(서하·몽골·송과 맞닿은 선)을 고치면 다시 만들어지고, west 전역은 `mongol-empire`·`khwarazmian-empire` 전체 모양(1220·1221·1240·1241·1258)과 `volga-bulgaria`·`ryazan`·`cuman-tribes`·`rus-principalities`·`hungary-kingdom`(1240·1241)·`abbasid-caliphate`(1257) 영토를, song 전역은 `song`(1236·1259·1273·1276) 영토를 읽으므로 이 나라들의 국경을 고쳐도 다시 만들어진다(진영 본토는 entities라 저절로 따라옴). 명청 교체 전쟁 생성기는 liaodong 전역에서 장면 해의 명(1619·1642) 영토를 점령 도형의 거름으로, 후금(1619) 영토를 1619년 장면 후금 땅의 바탕으로 쓰므로 명의 요동·요서 국경(후금·청·몽골·조선과 맞닿은 선)과 후금 1616~1620 판을 고치면 다시 만들어지고(1619년 밖 liaodong 진영 본토는 entities라 저절로 따라옴), conquest 전역은 `ming`(1643)·`qing`(1643·1644·1645·1647·1650·1659·1662) 영토를 바탕으로 모든 진영 도형을 만들므로 명·청의 바깥 국경(몽골·티베트·버마·베트남과 맞닿은 선)과 해안·섬, 중국 행정구역 조각(`data/base/fragments/china`)을 고쳐도 다시 만들어진다. 7년 전쟁 생성기는 europe 전역에서 `prussia`·`holy-roman-empire`(1756) 영토와 독일 작센주 조각(`data/base/fragments/europe`의 `DE-SN`)을 점령 도형의 바탕과 거름으로 쓰므로 프로이센(브란덴부르크·포메른·슐레지엔·동프로이센·베저강 서쪽 땅)과 신성 로마 제국 묶음의 국경·해안, 작센주 조각을 고치면 다시 만들어진다(진영 본토는 entities라 저절로 따라옴). north-america 전역은 `province-of-pennsylvania`·`province-of-new-york`(1754·1757)·`new-france-canada`(1759·1762)·`french-louisiana`(1761·1762)·`cuba-captaincy-general`·`newfoundland`(1762) 영토를, india 전역은 `bengal-nawabs`·`carnatic-nawab`·`hyderabad-state`·`french-india`(1757·1760·1761) 영토를 바탕으로 쓰므로 이 나라들의 국경·해안을 고쳐도 다시 만들어진다. 프로이센-프랑스 전쟁 생성기는 1870·1871년 `france` 영토와 1871년 `german-empire` 영토(비치 요새 원), 프랑스 데파르트망 조각(`data/base/fragments/europe`의 `FR-xx`)을 점령 도형의 바탕과 거름으로 쓰므로 프랑스 국경·해안(알자스-로렌 경계 포함)이나 프랑스 데파르트망 조각을 고치면 다시 만들어진다(진영 본토는 entities라 저절로 따라옴).
- 경유점 이름과 좌표는 기억에서 옮기지 말고 위키백과 API로 대조(W2: 이름 붙은 255개 중 43개를 1~8km 고침).
- 날짜·참전 기간 오류(만주국 끝 1945-08-18, 루마니아·불가리아 1944 편 바꿈), 진영 이름('일본' 진영이 타이·만주국까지 덮음, 정할 점 W3-⑤).

## 5. 검사

- 사건 `front:` 한 줄은 적용 스크립트가 **앵커**(`- id:` 블록의 `sources:` 뒤)로 넣고, 사건 파일의 다른 곳은 건드리지 않는다. 줄바꿈 유지, 두 번 돌려도 같음, 기준 HEAD 확인.
- 현재 명령: `npm run build:data -- --war <id>`(이 전쟁만, 아래 5.1) → 단계 끝에 한 번 전체 `npm run build:data`(전쟁 오류 0, 전체 6~18분) → `npm run check:data`(경고 수 bash `grep -c '^  경고'`, 기준 52 — 늘면 이유) → `typecheck` → `build`. 작업 중 점검 도구(옛 `w2/check.mjs mini`·`built`, 미리보기 `png.mjs`)는 저장소에 옮기지 않았고 인계 폴더 `ww-generators/`에만 남아 있다(생성기와 따로 돈다).
- 결과 노트에 넣을 표: 스냅샷×진영 조각 수·넓이(넓이 0·가는 띠 없음), 도시×날짜 판정, 전투·화살표 좌표 5km, 사건 연결 표.

### 5.1 전쟁 하나만 빌드하고 지점 검사하기

전체 `build:data`가 길었던 것은 전쟁 계산(세계 대전 2 하나가 캐시 없이 4~5분)이 매번 돌았기 때문이다. 이제 장면(스냅샷)마다 결과를 `.cache/build-data-wars/`에 저장하므로, 고친 장면만 다시 계산한다.
```
npm run build:data -- --war world-war-2            # 이 전쟁만: wars/<id>.json과 wars.json의 그 항목만 갱신 (캐시 적중 때 약 6초)
npm run build:data -- --war imjin-war,korean-war   # 쉼표나 여러 번 (없는 id는 오류)
npm run build:data -- --check --war world-war-2    # 쓰지 않고 장면이 오류 없이 계산되는지만 (약 6초)
npm run build:data -- --no-wars                    # 전쟁 빼고 전부 (약 30초)
```
- 끝 줄에 `전쟁 장면 캐시: 적중 a · 계산 b`가 나온다. 캐시 없이 처음 계산하면 세계 대전 1 약 1분, 세계 대전 2 약 4분 20초(5분 안이지만 여유가 적으니 다른 명령과 같이 돌리지 않는다), 작은 전쟁 10개는 합쳐 20초 안팎이다. 장면 열쇠에는 설명글·화살표·전투가 들어가지 않으므로 글만 고치면 모두 적중한다.
- 전쟁 계산 코드(`wars.ts`·`geo.ts`·`war-cache.ts`)를 고치면 장면 캐시 전체가 무효가 된다(의도된 동작).
- `--war`는 `public/data`가 이미 있을 때 쓴다(없으면 고른 전쟁만 담아 새로 쓰고 경고). 한 번은 전체 `npm run build:data`가 필요하다.

**지점 검사**: `npm run test:geo -- --only places`(전쟁 지점은 `data/tests/places/war-*.yaml`, 약 6초). 전쟁 지점 한 줄은 `war`·`date`(장면 날짜와 똑같이)·`theater`(전역이 여럿일 때)·`at`·`expect`(진영 id, `none`, 또는 전선 위를 뜻하는 `front` — 어느 진영 경계든 `tolerance` km 안, 기본 5)를 적는다. 겹치는 곳은 마지막 진영이 이긴다(빌드와 같음).
- 새 장면·도시를 더하면 그 도시를 정답표에 한 줄씩 보탠다(도시×날짜 판정표를 대신한다). 새 지점은 `url`이 필수다(`필요`+`legacy: true`는 옛 지점만).
- 전쟁 도형이 지금 입력(전쟁 YAML·손그림 geojson·쓰는 나라의 `data/geo`·빌드 코드)으로 만든 것이 아니면(입력 해시가 `.cache/build-data-wars/built.json`의 기록과 다름) 그 전쟁 지점은 `건너뜀`이고 머리 줄에 `건너뜀 N`이 붙는다(국경을 고친 뒤에는 `npm run finish:border`가 이 전쟁들만 찾아 `build:data -- --war`로 다시 만든다). `--ci`에서는 실패다. 위 `--war`로 다시 만든다(파일 시각은 보지 않으므로 `gen:geo`로 시각만 바뀐 것은 문제 없음).
- 전쟁 지점 정답표(`war-*.yaml`, 점수는 `npm run test:geo` 요약의 places 줄)는 대부분 `legacy`이고(새 지점은 지점마다 근거 URL), 정답표 전체가 지금 지도와 같은 점만 넣은 회귀 시험이다(지도가 맞다는 사실 확인이 아님). `url: 필요`+`legacy: true` 지점은 근거 확인 전이고, 근거 URL은 그 절의 대표 근거일 수 있어 지점마다의 근거가 아닐 수 있다. 지금 지도와 다른 지점은 `_review-needed.yaml`에 있다(러너가 읽지 않음).
- 실패 줄 예: `✗ places 1943-07-10 world-war-2/europe 시라쿠사 [15.29,37.07] 기대 allies, 실제 axis (경계까지 3.1km)`. 전선을 고쳐야 하면 고치고, 일부러 그렇게 둔 것은 `data/tests/allow/places.yaml`에 `key`(열쇠 그대로)·`reason`·`decided`로 적는다. 아직 판단 못 한 지점은 `data/tests/places/_review-needed.yaml`(러너가 읽지 않음)에 둔다.
- 가는 띠·넓이 0 조각은 `strips`·`zero` 검사가 data/geo 쪽을 본다(전쟁 도형의 조각 수·넓이는 빌드 뒤 `wars.json`에서 따로 뽑아 점검). 자세한 사용법: [border.md](border.md) 5.1.

## 6. 비용 줄이기

- 전쟁 16장면을 4장면씩 구현 에이전트 넷에 나눈다(에이전트 하나 20만 안). 진영 id·색·경계 규칙은 지시문에 박고, 이음매는 마지막에 한 에이전트가 맞춘다.
- 웹 조사는 에이전트당 15번 안팎, 먼저 볼 출처(위키백과 전황도, West Point Atlas, 공식 전사)를 정해 주고 조사 메모를 공유한다.
- 화면 스크린샷은 최소: 판정표와 미리보기 PNG를 쓰고, 사용자에게 보일 한두 장만 찍는다(이미지는 끝까지 다시 읽힘).
- 반영이 '정해진 지점 몇 곳'이면 생성 스크립트 + 지적 파일만 든 새 작은 에이전트에게. 생성 스크립트·입력은 저장소 `scripts/wars/`에 둔다(재현성).
- 외부 요청에 개인정보 금지(W2 사고), 정션 붙은 사본 `rm -rf` 금지.
