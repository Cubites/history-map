// 태평천국 운동 생성기 지명 좌표 [경도, 위도]
// - 위키백과 API(en, prop=coordinates)로 받은 문서 좌표(2026-12-13). 괄호는 문서 제목.
// - 'wd'는 위키데이터 P625(zh 문서 이름으로 찾음), '명청'은 scripts/wars/ming-qing-transition/conquest.mjs 표 C와 같은 값(2026-12-10 위키백과 API).
// - 좌표가 없는 작은 곳(사의도·롄전·펑관툰 등)은 그곳이 든 현의 좌표를 쓰고 '근사'라고 적는다.
// 전쟁 파일(data/wars/cn-07-taiping-rebellion.yaml)의 전투 위치·화살표 점과 정답표(data/tests/places/war-taiping-rebellion.yaml)도 이 값을 쓴다.
export const C = {
  // ── 광시·후난 (1851~1852) ──
  jintian: [110.1161, 23.5876], // 금전 (wd 金田镇 — Jintian, Guangxi)
  guiping: [110.0833, 23.4], // 구이핑(심주) (Guiping)
  wuxuan: [109.663, 23.594], // 우쉬안(동향) (Wuxuan County)
  yongan: [110.5, 24.7833], // 영안주 = 멍산현 (Mengshan County)
  guilin: [110.296, 25.275], // 계림 (Guilin) — 명청과 같은 값
  quanzhou: [111.073, 25.929], // 취안저우(광시) (Quanzhou County) — 명청과 같은 값. 사의도는 이 현 안(근사)
  daozhou: [111.601, 25.527], // 다오저우 (Dao County)
  chenzhou: [113.016, 25.77], // 천저우 (Chenzhou)
  changsha: [112.939, 28.228], // 창사 (Changsha) — 명청
  xiangtan: [112.9454, 27.8313], // 샹탄 (Xiangtan)
  yueyang: [113.1289, 29.3564], // 웨양(악주) (Yueyang) — 명청
  // ── 후베이 ──
  wuchang: [114.3404, 30.5619], // 우창 (Wuchang, Wuhan) — 명청
  hanyang: [114.2119, 30.5397], // 한양 (Hanyang, Wuhan)
  hankou: [114.2726, 30.5812], // 한커우 (wd 汉口)
  huangzhou: [114.879, 30.434], // 황저우 (Huangzhou, Huanggang)
  wuxue: [115.561, 29.844], // 우쉐(광제) (Wuxue) — 톈자전 맞은편
  huangmei: [115.9442, 30.0705], // 황메이 (Huangmei County)
  chongyang: [114.04, 29.556], // 충양 (Chongyang County)
  // ── 장시 ──
  jiujiang: [115.954, 29.661], // 주장 (Jiujiang) — 명청
  hukou: [116.2814, 29.6539], // 후커우 (Hukou County)
  pengze: [116.549, 29.896], // 펑쩌 (Pengze County)
  nankang: [116.0417, 29.4472], // 난캉부 = 루산시(성쯔) (wd 庐山市)
  nanchang: [115.858, 28.683], // 난창 (Nanchang) — 명청
  ruizhou: [115.361, 28.441], // 루이저우부 = 가오안 (Gao'an)
  linjiang: [115.5462, 28.0546], // 린장부 = 장수 (Zhangshu)
  yuanzhou: [114.417, 27.816], // 위안저우부 = 이춘 (Yichun, Jiangxi)
  jian: [114.9668, 27.0912], // 지안 (Ji'an)
  fuzhoujx: [116.358, 27.949], // 푸저우(장시) (Fuzhou, Jiangxi)
  jianchang: [116.637, 27.5697], // 젠창부 = 난청 (Nancheng County)
  raozhou: [116.7036, 29.0058], // 라오저우부 = 포양 (Poyang County)
  jingdezhen: [117.1986, 29.2917], // 징더전 (Jingdezhen)
  ganzhou: [114.933, 25.831], // 간저우 (Ganzhou) — 명청
  // ── 안후이 ──
  anqing: [117.1153, 30.5318], // 안칭 (Anqing) — 명청
  susong: [116.129, 30.154], // 쑤쑹 (Susong County)
  taihu: [116.309, 30.454], // 타이후 (Taihu County)
  qianshan: [116.581, 30.631], // 첸산 (Qianshan, Anhui)
  tongcheng: [116.9367, 31.0358], // 퉁청 (Tongcheng, Anhui)
  shucheng: [116.949, 31.462], // 수청 (Shucheng County)
  sanhe: [117.2387, 31.5183], // 삼하진 (wd 三河镇 (肥西县))
  luzhou: [117.2273, 31.8206], // 여주 = 허페이 (Hefei) — 명청
  luan: [116.52, 31.736], // 루안 (Lu'an)
  chizhou: [117.4914, 30.665], // 츠저우 = 구이츠 (Guichi, Chizhou)
  tongling: [117.811, 30.945], // 퉁링 (Tongling)
  wuwei: [117.9023, 31.3044], // 우웨이 (Wuwei, Anhui)
  wuhu: [118.4331, 31.3526], // 우후 (Wuhu) — 명청
  hexian: [118.35, 31.74], // 허저우 (He County)
  chuzhou: [118.333, 32.256], // 추저우 (Chuzhou)
  fengyang: [117.5318, 32.8757], // 펑양 (Fengyang County)
  bozhou: [115.7786, 33.8463], // 보저우 (Bozhou)
  // ── 장쑤 ──
  nanjing: [118.7789, 32.0608], // 난징 (Nanjing) — 명청
  xiaoling: [118.8396, 32.0583], // 효릉(효릉위, 강남대영 자리) (Xiao Mausoleum)
  pukou: [118.6278, 32.0667], // 푸커우 (Pukou, Nanjing)
  luhe: [118.8375, 32.3473], // 류허 (wd 六合区)
  tianchang: [119.0041, 32.6853], // 톈창 (wd 天长市)
  yizheng: [119.1848, 32.2723], // 이정 (Yizheng)
  guazhou: [119.3832, 32.2527], // 과주 (wd 瓜洲镇)
  yangzhou: [119.4128, 32.3944], // 양저우 (Yangzhou) — 명청
  zhenjiang: [119.424, 32.188], // 전장 (Zhenjiang) — 명청
  jurong: [119.1595, 31.9579], // 쥐룽 (wd 句容市)
  lishui: [119.0336, 31.5853], // 리수이 (Lishui, Nanjing)
  danyang: [119.586, 32.0], // 단양 (Danyang, Jiangsu)
  yuhuatai: [118.7753, 31.9989], // 우화대 (wd 雨花台)
  // ── 장쑤 남부·상하이 (1860~1864, 차례 B) ──
  changzhou: [119.974, 31.811], // 창저우 (Changzhou)
  wuxi: [120.0572, 31.5492], // 우시 (Wuxi)
  suzhou: [120.6194, 31.3], // 쑤저우 (Suzhou) — 명청
  jiangyin: [120.295, 31.839], // 장인 (Jiangyin) — 명청
  changshu: [120.753, 31.656], // 창수 (Changshu)
  kunshan: [120.985, 31.322], // 쿤산 (Kunshan)
  taicang: [121.174, 31.564], // 타이창 (Taicang)
  wujiang: [120.6399, 31.1598], // 우장 (wd 吴江区)
  jintan: [119.529, 31.722], // 진탄 (Jintan, Changzhou)
  liyang: [119.4788, 31.4306], // 리양 (Liyang)
  yixing: [119.815, 31.36], // 이싱 (Yixing)
  gaochun: [118.9595, 31.358], // 가오춘 (Gaochun, Nanjing)
  shanghai: [121.4692, 31.2325], // 상하이 (Shanghai)
  songjiang: [121.2333, 31.0058], // 쑹장 (Songjiang, Shanghai)
  qingpu: [121.1239, 31.1507], // 칭푸 (Qingpu, Shanghai)
  jiading: [121.2336, 31.3374], // 자딩 (Jiading, Shanghai)
  // ── 저장·푸젠 ──
  jiaxing: [120.756, 30.747], // 자싱 (Jiaxing)
  tongxiang: [120.5333, 30.6333], // 퉁샹 (Tongxiang)
  haining: [120.6833, 30.5333], // 하이닝 (Haining)
  huzhou: [120.0875, 30.8925], // 후저우 (Huzhou)
  guangde: [119.421, 30.878], // 광더 (Guangde)
  hangzhou: [120.153, 30.267], // 항저우 (Hangzhou) — 명청
  yuhang: [119.9361, 30.272], // 여항(옛 현성) (wd 余杭街道)
  fuyang: [119.95, 30.05], // 푸양 (Fuyang, Hangzhou)
  xiaoshan: [120.25, 30.1667], // 샤오산 (Xiaoshan, Hangzhou)
  shaoxing: [120.5833, 30.0511], // 사오싱 (Shaoxing)
  zhuji: [120.2333, 29.7167], // 주지 (Zhuji)
  pujiang: [119.886, 29.4603], // 푸장 (Pujiang County, Zhejiang)
  jiande: [119.337, 29.4896], // 옌저우부 = 젠더 (Jiande)
  lanxi: [119.458, 29.208], // 란시 (Lanxi, Zhejiang)
  jinhua: [119.647, 29.079], // 진화 (Jinhua)
  longyou: [119.1828, 29.0353], // 룽유 (Longyou County)
  changshan: [118.511, 28.901], // 창산 (Changshan County)
  kaihua: [118.4154, 29.1373], // 카이화 (Kaihua County)
  ningbo: [121.6245, 29.8603], // 닝보 (Ningbo)
  cixi: [121.2333, 30.1667], // 츠시 (Cixi, Zhejiang)
  ningguo: [118.9861, 30.6267], // 닝궈 (Ningguo)
  qimen: [117.717, 29.854], // 치먼 (Qimen County)
  leping: [117.152, 28.978], // 러핑 (Leping)
  huoshan: [116.2667, 31.2667], // 훠산 (Huoshan County)
  yingshan: [115.681, 30.735], // 잉산(후베이) (Yingshan County, Hubei)
  shouzhou: [116.7982, 32.545], // 서우저우 = 서우현 (Shou County)
  quzhou: [118.8593, 28.9702], // 취저우 (Quzhou)
  pucheng: [118.5167, 27.9], // 푸청(푸젠) (Pucheng County, Fujian)
  jianning: [116.846, 26.831], // 젠닝 (Jianning County)
  tingzhou: [116.3333, 25.6833], // 팅저우 = 창팅 (Changting County) — 명청
  // ── 저장 동남부·안후이 남부 (반영 R1·R2, 2026-12-13 위키백과 API) ──
  yiwu: [120.0753, 29.3069], // 이우 (Yiwu)
  dongyang: [120.2167, 29.2667], // 둥양 (Dongyang)
  yongkang: [120.0333, 28.9], // 융캉 (Yongkang, Zhejiang)
  wuyi: [119.806, 28.9006], // 우이 (Wuyi County, Zhejiang)
  shangyu: [120.8667, 30.0167], // 상위 (Shangyu, Shaoxing)
  yuyao: [121.15, 30.05], // 위야오 (Yuyao)
  shengzhou: [120.8167, 29.6], // 성현 = 성저우 (Shengzhou)
  xinchang: [120.9039, 29.4998], // 신창 (Xinchang County)
  fenghua: [121.4167, 29.65], // 펑화 (Fenghua, Ningbo)
  ninghai: [121.429, 29.288], // 닝하이 (Ninghai County)
  tiantai: [121.0067, 29.1441], // 톈타이 (Tiantai County)
  xianju: [120.731, 28.8539], // 셴쥐 (Xianju County)
  linhai: [121.1167, 28.85], // 타이저우부 = 린하이 (Linhai)
  huangyan: [121.25, 28.65], // 황옌 (Huangyan, Taizhou)
  wenling: [121.3667, 28.3667], // 원링(옛 태평현) (Wenling)
  jiaojiang: [121.4386, 28.676], // 자오장(옛 하이먼) (wd 椒江区)
  xiangshan: [121.8738, 29.4719], // 샹산 (wd 象山县)
  lishuizj: [119.923, 28.468], // 추저우부 = 리수이(저장) (Lishui)
  jinyun: [120.05, 28.65], // 진윈 (Jinyun County)
  qingtian: [120.283, 28.123], // 칭톈 (Qingtian County)
  songyang: [119.481, 28.448], // 쑹양 (Songyang County)
  suichang: [119.276, 28.592], // 쑤이창 (Suichang County)
  yunhe: [119.55, 28.1], // 윈허 (Yunhe County)
  wenzhou: [120.6993, 27.9938], // 원저우 (Wenzhou)
  xuancheng: [118.759, 30.939], // 닝궈부 = 쉬안청 (Xuancheng)
  jingxian: [118.4199, 30.6886], // 징현 (Jing County, Anhui)
  jingde: [118.55, 30.298], // 징더 (Jingde County)
  taipingxian: [118.1416, 30.2729], // 타이핑현 = 황산구 (Huangshan District)
  nanling: [118.3274, 30.9178], // 난링 (Nanling County)
  dangtu: [118.498, 31.5712], // 당투(태평부) (Dangtu County)
  // ── 쓰촨 (석달개의 끝, 1863) ──
  anshunchang: [102.2832, 29.2765], // 안순창(쯔다디 옆 다두허 나루) (wd 安顺场镇)
  xichang: [102.2644, 27.8944], // 시창(닝위안부) (Xichang)
  chengdu: [104.0633, 30.66], // 청두 (Chengdu) — 명청
  // ── 북벌 길 (허난·산시·즈리·산둥) ──
  shangqiu: [115.656, 34.415], // 귀덕 = 상추 (Shangqiu) — 명청
  zhengzhou: [113.684, 34.764], // 정저우 (Zhengzhou)
  gongyi: [112.9667, 34.7667], // 궁이(사수 나루) (Gongyi)
  huaiqing: [112.951, 35.088], // 화이칭부 = 친양 (Qinyang)
  linfen: [111.519, 36.088], // 핑양부 = 린펀 (Linfen)
  hongtong: [111.675, 36.2537], // 훙퉁 (Hongtong County)
  linmingguan: [114.544, 36.744], // 임명관 = 융녠 (Yongnian, Handan)
  shenzhou: [115.56, 38.002], // 선저우 (Shenzhou City)
  cangzhou: [116.8387, 38.3047], // 창저우(즈리) (Cangzhou)
  jinghai: [116.9165, 38.9392], // 징하이 (wd 静海区)
  duliu: [116.9056, 39.0209], // 두류진 (wd 独流镇)
  tianjin: [117.2054, 39.1336], // 톈진 (Tianjin) — 명청
  beijing: [116.3975, 39.9067], // 베이징 (Beijing) — 명청
  baoding: [115.464, 38.874], // 바오딩 (Baoding) — 명청
  lianzhen: [116.75, 37.9], // 롄전 = 둥광현 (Dongguang County) — 근사
  gaotang: [116.231, 36.866], // 가오탕 (Gaotang County)
  fengguantun: [116.255, 36.581], // 펑관툰 = 츠핑 (Chiping, Liaocheng) — 근사
};
