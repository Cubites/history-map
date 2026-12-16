// 아랍의 정복 전쟁 생성기 지명 좌표 [경도, 위도] — 위키백과 API(en, prop=coordinates) 2026-12-13에 받은 값을 소수 넷째 자리로 줄임.
// 주석은 문서 제목. 전투 이름 붙은 점은 전투 문서의 좌표다. 기억으로 옮긴 좌표는 없다.
// 서방 점(옛 west 전역, 차례 A)과 동방 점(옛 east 전역, 차례 B). 2026-12-16 전역 하나(main)로 합치며 받은 점은 각 칸 끝 '합치기' 줄(같은 API).
export const C = {
  // ── 서방: 레반트 ──
  damascus: [36.3094, 33.5131], // Damascus
  bosra: [36.4806, 32.5183], // Bosra
  jabiya: [35.9967, 32.9189], // Jabiyah
  yarmuk: [35.9548, 32.8141], // Battle of the Yarmuk
  jerusalem: [35.2256, 31.7789], // Jerusalem
  caesarea: [34.8917, 32.5], // Caesarea Maritima
  gaza: [34.4597, 31.5075], // Gaza City
  ashkelon: [34.5667, 31.6667], // Ashkelon
  hebron: [35.0969, 31.5286], // Hebron
  amman: [35.9328, 31.9497], // Amman
  tiberias: [35.5333, 32.7944], // Tiberias
  beisan: [35.5, 32.5], // Beit She'an
  pella: [35.6167, 32.45], // Pella, Jordan (Battle of Fahl 좌표와 같음)
  ajnadayn: [34.95, 31.6833], // Battle of Ajnadayn
  homs: [36.7094, 34.7308], // Homs
  antioch: [36.1817, 36.2047], // Antioch
  aleppo: [37.16, 36.2], // Aleppo
  edessa: [38.7825, 37.15], // Edessa
  samosata: [38.4814, 37.5794], // Samsat
  tripoliLebanon: [35.8344, 34.4367], // Tripoli, Lebanon
  // 합치기(2026-12-16 위키백과 API)
  baalbek: [36.2073, 34.0063], // Baalbek
  banias: [35.6944, 33.2486], // Banias
  sidon: [35.3758, 33.5606], // Sidon
  beirut: [35.5058, 33.8981], // Beirut
  palmyra: [38.2681, 34.5514], // Palmyra
  // ── 서방: 이집트·북아프리카 ──
  alexandria: [29.8925, 31.1975], // Alexandria
  fustat: [31.2375, 30.005], // Fustat
  babylon: [31.2297, 30.0061], // Babylon Fortress
  heliopolis: [31.2889, 30.1294], // Battle of Heliopolis
  cyrene: [21.8625, 32.8225], // Cyrene, Libya
  tripoli: [13.1875, 32.8875], // Tripoli, Libya
  gabes: [10.1167, 33.8833], // Gabès
  sbeitla: [9.1294, 35.2297], // Sbeitla (수페툴라)
  kairouan: [10.1008, 35.6772], // Kairouan
  carthage: [10.3233, 36.8528], // Carthage (Battle of Carthage (698) 좌표와 같음)
  tangier: [-5.8039, 35.7767], // Tangier
  ceuta: [-5.3156, 35.8883], // Ceuta
  aswan: [32.8997, 24.0889], // Aswan (합치기 2026-12-16)
  // ── 서방: 이베리아·갈리아 ──
  tarifa: [-5.606, 36.014], // Tarifa
  algeciras: [-5.4539, 36.1275], // Algeciras
  gibraltar: [-5.35, 36.14], // Gibraltar
  guadalete: [-6.2167, 36.6], // Battle of Guadalete
  medinaSidonia: [-5.9167, 36.4667], // Medina-Sidonia
  jerez: [-6.1378, 36.6817], // Jerez de la Frontera
  seville: [-5.995, 37.3886], // Seville
  cordoba: [-4.78, 37.89], // Córdoba, Spain
  toledo: [-4.0244, 39.8567], // Toledo, Spain
  merida: [-6.3333, 38.9], // Mérida, Spain
  zaragoza: [-0.8833, 41.65], // Zaragoza
  covadonga: [-5.0556, 43.3089], // Battle of Covadonga
  narbonne: [3.0042, 43.1836], // Narbonne
  toulouse: [1.444, 43.6045], // Toulouse
  toulouseBattle: [1.45, 43.6], // Battle of Toulouse (721)
  bordeaux: [-0.58, 44.84], // Bordeaux
  poitiers: [0.34, 46.58], // Poitiers
  tours: [0.6892, 47.3936], // Tours
  toursBattle: [0.5406, 46.7811], // Battle of Tours
  // 합치기(2026-12-16 위키백과 API)
  caboDaRoca: [-9.5006, 38.7808], // Cabo da Roca (포르투갈 서쪽 끝)
  lugo: [-7.55, 43.0167], // Lugo (정답표의 갈리시아 점)
  carmona: [-5.6333, 37.4667], // Carmona, Spain
  niebla: [-6.6833, 37.3667], // Niebla, Spain
  badajoz: [-6.9753, 38.8803], // Badajoz
  talavera: [-4.8328, 39.9583], // Talavera de la Reina
  murcia: [-1.1303, 37.9833], // Murcia
  lorca: [-1.6944, 37.6798], // Lorca, Spain
  orihuela: [-0.9469, 38.0856], // Orihuela
  // ── 서방: 아나톨리아·콘스탄티노폴리스·바다 ──
  constantinople: [28.98, 41.0125], // Constantinople
  hagiaSophia: [28.98, 41.0083], // Hagia Sophia (정답표의 콘스탄티노폴리스 지점 — 도시 문서 좌표는 골든혼 물 위)
  abydos: [26.405, 40.1953], // Abydos (Hellespont)
  cyzicus: [27.8706, 40.3878], // Cyzicus
  amorium: [31.295, 39.0225], // Amorium
  masts: [30.2607, 36.2819], // Battle of the Masts
  // ── 동방: 아라비아·이라크 (차례 B, 2026-12-13 위키백과 API) ──
  medina: [39.61, 24.47], // Medina
  tayma: [38.5439, 27.6297], // Tayma
  kazima: [47.6713, 29.3929], // Kazma (사슬 전투 문서의 싸움터 카지마)
  ubulla: [47.5, 30.31], // Al-Ubulla
  basra: [47.81, 30.515], // Basra
  qadisiyyah: [44.5, 31.5833], // Battle of al-Qadisiyyah (정보 상자 좌표, frwiki 출처)
  hira: [44.39, 31.98], // Al-Hira
  kufa: [44.4, 32.03], // Kufa
  ctesiphon: [44.5806, 33.0936], // Ctesiphon (Siege of Ctesiphon (637) 좌표와 같음)
  jalula: [45.1667, 34.2833], // Battle of Jalula (정보 상자 좌표)
  hulwan: [45.855, 34.465], // Hulwan
  tikrit: [43.68, 34.61], // Tikrit
  mosul: [43.1292, 36.3417], // Mosul
  erbil: [44.0092, 36.1912], // Erbil
  // ── 동방: 이란 고원 ──
  ahvaz: [48.6783, 31.3047], // Ahvaz
  shushtar: [48.8594, 32.045], // Shoushtar
  nahavand: [48.3731, 34.1928], // Nahavand
  hamadan: [48.5147, 34.7983], // Hamadan
  isfahan: [51.6703, 32.6653], // Isfahan
  ray: [51.4344, 35.5975], // Ray, Iran
  qom: [50.8764, 34.64], // Qom
  istakhr: [52.9094, 29.9808], // Istakhr
  kerman: [57.0575, 30.2625], // Kerman
  zaranj: [61.86, 30.96], // Zaranj
  // 합치기(2026-12-16 위키백과 API)
  bost: [64.3692, 31.5831], // Lashkargah (옛 보스트)
  kandahar: [65.7158, 31.62], // Kandahar
  ghazni: [68.4233, 33.5492], // Ghazni
  // ── 동방: 호라산·트란스옥시아나 ──
  nishapur: [58.7933, 36.2061], // Nishapur
  tus: [59.5097, 36.4792], // Tus, Iran
  herat: [62.2031, 34.3419], // Herat
  merv: [62.1925, 37.6628], // Merv
  balkh: [66.8981, 36.7581], // Balkh
  termez: [67.2833, 37.2167], // Termez
  bukhara: [64.4231, 39.7667], // Bukhara
  samarkand: [66.9758, 39.6547], // Samarkand
  panjakent: [67.6167, 39.5], // Panjakent
  kesh: [66.8333, 39.05], // Shahrisabz (케슈)
  nasaf: [65.7847, 38.8611], // Qarshi (나사프)
  tashkent: [69.2797, 41.3111], // Tashkent (샤시)
  khujand: [69.6319, 40.2794], // Khujand
  defile: [66.9097, 39.2939], // Battle of the Defile (정보 상자 좌표 39°17′38″N 66°54′35″E)
  // ── 동방: 신드 ──
  debal: [67.5213, 24.7514], // Banbhore (데발로 보는 유적. 「Debal」 문서는 위치가 확정되지 않았다고 적음)
  nerun: [68.3683, 25.3792], // Hyderabad, Pakistan (Nerun Kot에서 넘겨줌)
  sehwan: [67.8594, 26.4193], // Sehwan
  aror: [68.9833, 27.65], // Aror
  brahmanabad: [68.7769, 25.8811], // Mansura, Sindh (Brahmanabad에서 넘겨줌)
  uch: [71.0667, 29.2333], // Uch
  multan: [71.4697, 30.1978], // Multan
};
