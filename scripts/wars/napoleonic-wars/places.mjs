// 나폴레옹 전쟁 생성기의 지명 좌표 [경도, 위도]
// 모두 위키백과 API(en, prop=coordinates)로 받은 문서 좌표다(2026-12-10). 지도 그림에서 읽은 좌표는 없다.
// 줄 끝 괄호는 문서 제목이 지명과 다를 때의 문서 제목. 이 표에 없는 경유점은 생성기 파일에 '어림'으로 적은 이름 없는 점이다.
// empire 전역 지명은 이 표 아래쪽에 이어 붙인다.
export const C = {
  // ── 1792 상파뉴·로렌 ──
  valmy: [4.7744, 49.0853], verdun: [5.3876, 49.162], longwy: [5.7606, 49.52], sainteMenehould: [4.9, 49.0833],
  grandpre: [4.8706, 49.3414], // (Grandpré, Ardennes)
  stenay: [5.1864, 49.4908], thionville: [6.1692, 49.3589], metz: [6.1778, 49.1203], varennes: [5.035, 49.2269], // (Varennes-en-Argonne)
  // ── 플랑드르·에노 ──
  lille: [3.0583, 50.6278], brussels: [4.3525, 50.8467], valenciennes: [3.5233, 50.3581], conde: [3.5914, 50.45], // (Condé-sur-l'Escaut)
  leQuesnoy: [3.6383, 50.2497], maubeuge: [3.9734, 50.2775], dunkirk: [2.3775, 51.0383], hondschoote: [2.5861, 50.9803],
  cambrai: [3.2356, 50.1767], bouchain: [3.3178, 50.2844], denain: [3.3958, 50.3294], saintAmand: [3.4281, 50.4486], // (Saint-Amand-les-Eaux)
  bavay: [3.7989, 50.2981], solesmes: [3.4992, 50.1861], // (Solesmes, Nord)
  // ── 사보이아·니스·피에몬테 ──
  chambery: [5.9118, 45.57], annecy: [6.133, 45.916], albertville: [6.3933, 45.6767], moutiers: [6.5344, 45.4858],
  saintJeanDeMaurienne: [6.3484, 45.2729], cluses: [6.5794, 46.0611], bonneville: [6.4014, 46.0797], sallanches: [6.6328, 45.9372],
  bourgSaintMaurice: [6.7694, 45.6175], aiguebelle: [6.3061, 45.5433], modane: [6.6736, 45.2022], montCenis: [6.9008, 45.2603],
  nice: [7.2663, 43.7034], toulon: [5.9306, 43.1258], turin: [7.6761, 45.0792], cuneo: [7.5478, 44.3894], ceva: [8.0333, 44.3833],
  aosta: [7.3167, 45.7333], greatStBernard: [7.1706, 45.8689], // (Great St Bernard Pass)
  fortBard: [7.7447, 45.6083], ivrea: [7.8833, 45.4667], chivasso: [7.8833, 45.1833], vercelli: [8.4231, 45.3256], novara: [8.62, 45.45],
  arona: [8.55, 45.75], // (Arona, Piedmont)
  alessandria: [8.6167, 44.9167], marengo: [8.6775, 44.8856], // (Spinetta Marengo)
  tortona: [8.8656, 44.8942], voghera: [9.0092, 44.9925], acqui: [8.4667, 44.6833], // (Acqui Terme)
  ovada: [8.6417, 44.6361], novi: [8.7906, 44.7617], // (Novi Ligure)
  // ── 루시용·카탈루냐·바스크 ──
  perpignan: [2.8956, 42.6986], ceret: [2.7522, 42.4892], villefranche: [2.3668, 42.5868], // (Villefranche-de-Conflent)
  collioure: [3.0814, 42.5267], thuir: [2.7572, 42.6331], trouillas: [2.8092, 42.6125], elne: [2.971, 42.5997], argeles: [3.0235, 42.5449], // (Argelès-sur-Mer)
  lePerthus: [2.8633, 42.465], leBoulou: [2.8308, 42.5247], prats: [2.48, 42.4039], // (Prats-de-Mollo-la-Preste)
  arlesSurTech: [2.6344, 42.4575], illeSurTet: [2.6214, 42.6717],
  figueres: [2.965, 42.2667], roses: [3.1831, 42.2631], girona: [2.8211, 41.9844], bascara: [2.911, 42.162],
  sanSebastian: [-1.9856, 43.3214], hondarribia: [-1.7958, 43.3667], tolosa: [-2.0833, 43.1333], bergara: [-2.4133, 43.1175],
  deba: [-2.3538, 43.2955], pamplona: [-1.65, 42.8167],
  // ── 라인강 ──
  luxembourg: [6.13, 49.6114], // (Luxembourg City)
  mainz: [8.2736, 49.9994], koblenz: [7.5978, 50.3597], cologne: [6.9528, 50.9364], bonn: [7.1022, 50.7353], aachen: [6.0836, 50.7756],
  kleve: [6.14, 51.79], wesel: [6.6178, 51.6586], speyer: [8.4311, 49.3194], worms: [8.3653, 49.6319], bingen: [7.9, 49.9667], // (Bingen am Rhein)
  ludwigshafen: [8.4353, 49.4811], neuss: [6.7, 51.2], landau: [8.1167, 49.2], strasbourg: [7.7458, 48.5833],
  // ── 코르시카 ──
  bastia: [9.4503, 42.7008], ajaccio: [8.7369, 41.9267],
  // ── 이탈리아 ──
  venice: [12.3358, 45.4375], verona: [10.9928, 45.4386], padua: [11.8733, 45.4078], udine: [13.2333, 46.0667], trieste: [13.7703, 45.6503],
  milan: [9.19, 45.4669], mantua: [10.7917, 45.1564], genoa: [8.9339, 44.4072], rome: [12.4828, 41.8933], ancona: [13.5167, 43.6169],
  florence: [11.2542, 43.7714], naples: [14.2486, 40.8358], bologna: [11.3428, 44.4939], pavia: [9.1542, 45.185], piacenza: [9.7006, 45.0478],
  cremona: [10.0247, 45.1333], brescia: [10.2167, 45.5417], bergamo: [9.67, 45.695], crema: [9.6869, 45.3633], asola: [10.4167, 45.2167],
  savona: [8.4811, 44.3081], laSpezia: [9.8167, 44.1], peschiera: [10.6833, 45.4333], modena: [10.9256, 44.6469], parma: [10.328, 44.8015],
  rivoli: [10.8167, 45.5667], // (Rivoli Veronese)
  // ── 스위스 ──
  zurich: [8.5411, 47.3744], winterthur: [8.7286, 47.4989], chur: [9.5333, 46.85], glarus: [9.0667, 47.0333], rapperswil: [8.8167, 47.2267],
  baden: [8.3, 47.4667], // (Baden, Switzerland)
  brugg: [8.2067, 47.4864], koblenzCH: [8.2333, 47.6167], // (Koblenz, Switzerland)
  schaffhausen: [8.6333, 47.7], stGallen: [9.3708, 47.4242], bern: [7.4475, 46.9481], lucerne: [8.3, 47.05],
  altdorf: [8.6333, 46.8667], uznach: [8.9833, 47.2333], walenstadt: [9.3167, 47.1167], disentis: [8.8667, 46.7], oberalp: [8.671, 46.659], // (Oberalp Pass)
  // ── 슈바벤·바이에른 ──
  ulm: [9.9911, 48.3986], memmingen: [10.1811, 47.9878], kempten: [10.3167, 47.7333], stockach: [9.0114, 47.8514],
  freiburg: [7.85, 47.995], kehl: [7.8167, 48.5667], offenburg: [7.9333, 48.4667], freudenstadt: [8.4111, 48.4633], tubingen: [9.0556, 48.52],
  ehingen: [9.7236, 48.2833], augsburg: [10.8978, 48.3689], munich: [11.575, 48.1375], fussen: [10.7, 47.5667], lindau: [9.6833, 47.5458], bregenz: [9.7492, 47.505],
  hohenlinden: [11.9981, 48.1597], // (Battle of Hohenlinden)
  // ── 이집트·지중해 ──
  alexandria: [29.8925, 31.1975], cairo: [31.2358, 30.0444], imbaba: [31.2006, 30.0925], rosetta: [30.4164, 31.4044], damietta: [31.8214, 31.4167],
  beniSuef: [31.0833, 29.0667], minya: [30.7444, 28.1194], asyut: [31.1667, 27.1833], sohag: [31.6969, 26.5576], qena: [32.7167, 26.1667],
  luxor: [32.6444, 25.6967], aswan: [32.8997, 24.0889], aboukirBay: [30.1167, 31.3333], // (Battle of the Nile)
  acre: [35.07, 32.922], // (Siege of Acre (1799))
  valletta: [14.5125, 35.8983], corfu: [19.9214, 39.6239], // (Corfu (city))
  // ── 그 밖 ──
  vienna: [16.3725, 48.2083], lisbon: [-9.15, 38.7253], madrid: [-3.7033, 40.4169], london: [-0.1275, 51.5072],
  jemappes: [3.8886, 50.4559], neerwinden: [5.05, 50.7667], fleurus: [4.5333, 50.4833], // (Battle of Jemappes·Neerwinden (1793)·Fleurus (1794))
  lodi: [9.5089, 45.3192], arcole: [11.2775, 45.3572], // (Battle of Lodi·Arcole)
  // ══ empire 전역 (1803~1815) ══
  // ── 오스트리아·모라비아·헝가리 서부 ──
  brno: [16.6083, 49.1925], austerlitz: [16.8764, 49.1533], // (Slavkov u Brna)
  pratzen: [16.7625, 49.1281], // (Battle of Austerlitz)
  olomouc: [17.2508, 49.5939], jihlava: [15.5906, 49.4003], znojmo: [16.0489, 48.8556], linz: [14.2864, 48.3058], salzburg: [13.045, 47.8],
  stPolten: [15.6167, 48.2], // (St. Pölten)
  wienerNeustadt: [16.2325, 47.8089], graz: [15.4386, 47.0708], maribor: [15.6456, 46.5575], klagenfurt: [14.3, 46.6167], villach: [13.85, 46.6167],
  innsbruck: [11.3933, 47.2683], kufstein: [12.1667, 47.5833], bolzano: [11.35, 46.5], trento: [11.1167, 46.0667], bratislava: [17.1097, 48.1439],
  gyor: [17.6344, 47.6842], sopron: [16.5831, 47.6849], wagram: [16.5667, 48.3], // (Deutsch-Wagram)
  wagramField: [16.5578, 48.2956], aspern: [16.5025, 48.2131], // (Battle of Wagram·Battle of Aspern–Essling)
  ljubljana: [14.5061, 46.0514], gorizia: [13.6167, 45.9333], palmanova: [13.31, 45.9054], rijeka: [14.4411, 45.3272], karlovac: [15.55, 45.4833],
  zadar: [15.2275, 44.1142], split: [16.44, 43.51], // (Split, Croatia)
  // ── 독일 ──
  hanover: [9.7167, 52.3667], hameln: [9.3667, 52.1], // (Hamelin)
  osnabruck: [8.05, 52.2833], luneburg: [10.4144, 53.2525], hamburg: [10.0, 53.55], lubeck: [10.6864, 53.8697], bremen: [8.8072, 53.0758],
  kiel: [10.1394, 54.3233], schwerin: [11.4167, 53.6333], rostock: [12.1333, 54.0833], stralsund: [13.0819, 54.3092],
  berlin: [13.405, 52.52], magdeburg: [11.6392, 52.1317], halle: [11.9697, 51.4828], // (Halle (Saale))
  dessau: [12.25, 51.8333], wittenberg: [12.6484, 51.8671], torgau: [13.0056, 51.5603], leipzig: [12.375, 51.34], leipzigField: [12.4133, 51.3122], // (Battle of Leipzig)
  dresden: [13.74, 51.05], bautzen: [14.4242, 51.1814], gorlitz: [14.9872, 51.1528], jena: [11.5861, 50.9272], auerstedt: [11.5875, 51.0994],
  weimar: [11.3294, 50.9811], erfurt: [11.0289, 50.9781], gotha: [10.7014, 50.9494], apolda: [11.5167, 51.0167], naumburg: [11.8167, 51.15], // (Naumburg (Saale))
  zeitz: [12.1383, 51.0478], gera: [12.0833, 50.8806], saalfeld: [11.3667, 50.65], rudolstadt: [11.3275, 50.7169], schleiz: [11.8167, 50.5833],
  plauen: [12.1167, 50.4833], hof: [11.9167, 50.3167], // (Hof, Bavaria)
  coburg: [10.9667, 50.2667], kronach: [11.3281, 50.2411], bamberg: [10.8869, 49.8914], kassel: [9.4979, 51.3158],
  wurzburg: [9.9333, 49.7833], nuremberg: [11.0775, 49.4539], regensburg: [12.0833, 49.0167], passau: [13.4647, 48.5744], stuttgart: [9.18, 48.7775],
  nordlingen: [10.4883, 48.8511], dinkelsbuhl: [10.3194, 49.0708], rothenburg: [10.1833, 49.3833], // (Rothenburg ob der Tauber)
  neuUlm: [10.0, 48.3833], frankfurt: [8.6822, 50.1106], hanau: [8.9169, 50.1328], dusseldorf: [6.7767, 51.2256], munster: [7.6256, 51.9625],
  // ── 프로이센·폴란드·발트 ──
  szczecin: [14.5481, 53.4325], kostrzyn: [14.6667, 52.5883], // (Kostrzyn nad Odrą)
  glogow: [16.0803, 51.6589], gdansk: [18.6453, 54.3475], torun: [18.6111, 53.0222], grudziadz: [18.755, 53.4875], kolobrzeg: [15.5761, 54.1761],
  elblag: [19.4, 54.1667], konigsberg: [20.4531, 54.7003], // (Kaliningrad)
  eylau: [20.6333, 54.4], // (Bagrationovsk)
  friedland: [21.0333, 54.4333], // (Pravdinsk)
  tilsit: [21.8864, 55.0808], // (Sovetsk, Kaliningrad Oblast)
  memel: [21.135, 55.7125], // (Klaipėda)
  pillau: [19.9167, 54.65], // (Baltiysk)
  warsaw: [21.0111, 52.23], modlin: [20.6819, 52.4383], // (Modlin Fortress)
  poznan: [16.9336, 52.4083], pultusk: [21.0833, 52.7], bialystok: [23.1456, 53.1353], krakow: [19.9372, 50.0614], kielce: [20.6333, 50.8742],
  radom: [21.1567, 51.4036], sandomierz: [21.75, 50.6833], lublin: [22.5667, 51.25], zamosc: [23.2528, 50.7167], pulawy: [21.9667, 51.4167],
  tarnow: [20.9886, 50.0125], jaroslaw: [22.6797, 50.0186], lviv: [24.0322, 49.8425], ternopil: [25.6, 49.5667],
  // ── 러시아 서부 ──
  kaunas: [23.8861, 54.8972], vilnius: [25.28, 54.6872], grodno: [23.8333, 53.6667], lida: [25.2958, 53.8956], minsk: [27.5586, 53.9006],
  brest: [23.6569, 52.1347], // (Brest, Belarus)
  kobryn: [24.3667, 52.2167], pinsk: [26.1031, 52.1153], slutsk: [27.5667, 53.0333], kovel: [24.7167, 51.2167], lutsk: [25.3358, 50.75],
  bobruisk: [29.2333, 53.15], // (Babruysk)
  mogilev: [30.35, 53.9167], orsha: [30.4258, 54.5092], vitebsk: [30.2056, 55.1917], polotsk: [28.8, 55.4833], drissa: [27.95, 55.7833], // (Vyerkhnyadzvinsk)
  velizh: [31.1833, 55.6], riga: [24.1064, 56.9489], mitau: [23.7139, 56.6483], // (Jelgava)
  dunaburg: [26.5356, 55.875], // (Daugavpils)
  smolensk: [32.0453, 54.7828], dorogobuzh: [33.3, 54.9167], vyazma: [34.2912, 55.2107], gzhatsk: [35.0167, 55.55], // (Gagarin, Smolensk Oblast)
  mozhaysk: [36.0333, 55.5167], borodino: [35.8211, 55.5086], // (Battle at Borodino Field)
  moscow: [37.6178, 55.7558], podolsk: [37.5456, 55.4311], maloyaroslavets: [36.4667, 55.0167], kaluga: [36.2833, 54.55], barysaw: [28.5, 54.2333],
  // ── 이베리아 ──
  porto: [-8.6108, 41.15], coimbra: [-8.4139, 40.2028], leiria: [-8.8, 39.75], elvas: [-7.15, 38.8667], almeida: [-6.9, 40.7167], // (Almeida, Portugal)
  aCoruna: [-8.3961, 43.3711], santiago: [-8.5444, 42.8778], lugo: [-7.55, 43.0167], oviedo: [-5.845, 43.36], gijon: [-5.7, 43.5333],
  santander: [-3.805, 43.4628], bilbao: [-2.9236, 43.2569], vitoria: [-2.6833, 42.85], // (Vitoria-Gasteiz)
  burgos: [-3.7067, 42.35], leon: [-5.57, 42.6056], astorga: [-6.0633, 42.4589], // (Astorga, Spain)
  palencia: [-4.5333, 42.0167], valladolid: [-4.7236, 41.6528], zamora: [-5.7556, 41.4989], salamanca: [-5.6642, 40.965], arapiles: [-5.6247, 40.8892], // (Battle of Salamanca)
  ciudadRodrigo: [-6.5392, 40.5969], arandaDeDuero: [-3.6833, 41.6833], segovia: [-4.1183, 40.9481], guadalajara: [-3.1674, 40.6337], cuenca: [-2.1344, 40.0717],
  toledo: [-4.0244, 39.8567], talavera: [-4.8328, 39.9583], // (Talavera de la Reina)
  ciudadReal: [-3.9167, 38.9833], badajoz: [-6.9753, 38.8803], merida: [-6.3333, 38.9], // (Mérida, Spain)
  seville: [-5.995, 37.3886], cadiz: [-6.2975, 36.535], cordoba: [-4.78, 37.89], bailen: [-3.7667, 38.0833], jaen: [-3.7711, 37.7667], granada: [-3.6, 37.175],
  guadix: [-3.135, 37.3006], baza: [-2.7667, 37.4833], almeria: [-2.4639, 36.8417], malaga: [-4.42, 36.7194], murcia: [-1.1303, 37.9833], lorca: [-1.6944, 37.6798],
  cartagena: [-0.9842, 37.6019], alicante: [-0.4831, 38.3453], valencia: [-0.3764, 39.47], requena: [-1.1017, 39.4861], sagunto: [-0.2783, 39.68],
  castellon: [-0.0331, 39.9831], teruel: [-1.1072, 40.3436], zaragoza: [-0.8833, 41.65], calatayud: [-1.6333, 41.35], huesca: [-0.4167, 42.1333],
  jaca: [-0.55, 42.55], monzon: [0.19, 41.91], alcaniz: [-0.1336, 41.0511], logrono: [-2.4456, 42.465], lleida: [0.6333, 41.6167], tarragona: [1.2528, 41.1175],
  barcelona: [2.1769, 41.3828], martorell: [1.928, 41.477], cervera: [1.2714, 41.6656], hostalric: [2.6333, 41.75], gibraltar: [-5.35, 36.14],
  trafalgar: [-6.2, 36.25], // (Battle of Trafalgar)
  // ── 프랑스·저지대 ──
  paris: [2.3522, 48.8567], versailles: [2.1203, 48.8047], // (Palace of Versailles)
  fontainebleau: [2.7025, 48.4097], corbeil: [2.482, 48.6139], // (Corbeil-Essonnes)
  orleans: [1.909, 47.9025], compiegne: [2.8231, 49.4149], soissons: [3.3236, 49.3817], laon: [3.6206, 49.5644], reims: [4.0347, 49.2628],
  chalons: [4.365, 48.9575], // (Châlons-en-Champagne)
  troyes: [4.0792, 48.2997], sens: [3.2877, 48.1975], auxerre: [3.5672, 47.7986], dijon: [5.0167, 47.3167], chalonSurSaone: [4.8528, 46.7806],
  macon: [4.8313, 46.3063], lyon: [4.835, 45.7675], vienne: [4.8781, 45.5242], // (Vienne, Isère)
  valence: [4.8917, 44.9333], grenoble: [5.7224, 45.1715], besancon: [6.02, 47.24], belfort: [6.85, 47.64],
  bordeaux: [-0.58, 44.84], agen: [0.6212, 44.2049], montauban: [1.3558, 44.0181], toulouse: [1.444, 43.6045], tarbes: [0.07, 43.23], pau: [-0.37, 43.3], // (Pau, Pyrénées-Atlantiques)
  orthez: [-0.77, 43.49], bayonne: [-1.48, 43.49], hendaye: [-1.77, 43.36],
  antwerp: [4.4003, 51.2178], charleroi: [4.4475, 50.4081], namur: [4.8667, 50.4667], liege: [5.5706, 50.6397], wavre: [4.6, 50.7167],
  mons: [3.9525, 50.4547], // (Mons, Belgium)
  waterloo: [4.4122, 50.6781], // (Battle of Waterloo)
  ligny: [4.5747, 50.5119], quatreBras: [4.4533, 50.5714], plancenoit: [4.4295, 50.6607], genappe: [4.45, 50.6], gembloux: [4.6833, 50.5667],
  // ── 이탈리아 남부·스칸디나비아 ──
  palermo: [13.3517, 38.1111], messina: [15.5542, 38.1936], reggioCalabria: [15.6619, 38.1114], taranto: [17.2431, 40.4711], cosenza: [16.25, 39.3],
  tolentino: [13.2911, 43.2136], // (Battle of Tolentino)
  copenhagen: [12.5683, 55.6761], stockholm: [18.0686, 59.3294],
};
