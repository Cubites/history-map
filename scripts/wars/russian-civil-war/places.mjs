// 러시아 내전 생성기 지명 좌표 [경도, 위도] (scenes.mjs·YAML 전투·holds·정답표가 같은 값을 씀)
// 위키백과 API(en, prop=coordinates)로 2026-12-15 받음. 줄 끝 주석은 위키데이터 번호와 en 문서 이름(일부는 위키데이터 P625를 직접 받음).
// 지명은 지금 이름의 영어 문서로 찾았다(예: tsaritsyn = Volgograd, yekaterinodar = Krasnodar). 기억으로 옮긴 좌표는 없다.
export const C = {
  moscow: [37.6178, 55.7558], // Q649 Moscow
  petrograd: [30.3086, 59.9375], // Q656 Saint Petersburg
  kazan: [49.1089, 55.7964], // Q900 Kazan
  sviyazhsk: [48.6528, 55.7703], // Q1717770 Sviyazhsk
  simbirsk: [48.3667, 54.3167], // Q5627 Ulyanovsk
  samara: [50.1408, 53.2028], // Q894 Samara
  syzran: [48.4722, 53.1567], // Q2219 Syzran
  ufa: [55.9475, 54.7261], // Q911 Ufa
  yekaterinburg: [60.6128, 56.8356], // Q887 Yekaterinburg
  perm: [56.3167, 58], // Q915 Perm, Russia
  izhevsk: [53.1833, 56.8333], // Q5426 Izhevsk
  votkinsk: [54, 57.05], // Q133838 Votkinsk
  orenburg: [55.1, 51.7833], // Q5337 Orenburg
  uralsk: [51.3725, 51.2225], // Q487439 Oral, Kazakhstan
  omsk: [73.3667, 54.9833], // Q898 Omsk
  irkutsk: [104.28, 52.2892], // Q6576 Irkutsk
  vladivostok: [131.8853, 43.115], // Q959 Vladivostok
  arkhangelsk: [40.5375, 64.5431], // Q1851 Arkhangelsk
  murmansk: [33.075, 68.9706], // Q1763 Murmansk
  novocherkassk: [40.0939, 47.4222], // Q175452 Novocherkassk
  yekaterinodar: [38.9667, 45.0333], // Q3646 Krasnodar
  tsaritsyn: [44.5147, 48.7086], // Q914 Volgograd
  astrakhan: [48.035, 46.35], // Q3927 Astrakhan
  tashkent: [69.2797, 41.3111], // Q269 Tashkent
  ashgabat: [58.38, 37.9375], // Q23438 Ashgabat
  stavropol: [41.9833, 45.05], // Q5206 Stavropol
  pyatigorsk: [43.0667, 44.05], // Q41970 Pyatigorsk
  baku: [49.8325, 40.3756], // Q9248 Baku
  chita: [113.4667, 52.05], // Q53139 Chita, Zabaykalsky Krai
  khabarovsk: [135.0833, 48.4833], // Q4454 Khabarovsk
  blagoveshchensk: [127.5333, 50.25], // Q6934 Blagoveshchensk
  buguruslan: [52.4358, 53.6583], // Q132829 Buguruslan
  oryol: [36.0694, 52.9686], // Q3118 Oryol
  kursk: [36.1833, 51.7167], // Q3159 Kursk
  voronezh: [39.2106, 51.6717], // Q3426 Voronezh
  gatchina: [30.1333, 59.5833], // Q7436 Gatchina
  yamburg: [28.6167, 59.3667], // Q15270 Kingisepp
  pskov: [28.3333, 57.8167], // Q2214 Pskov
  kurgan: [65.35, 55.4667], // Q13379 Kurgan, Kurgan Oblast
  petropavl: [69.1667, 54.8833], // Q488379 Petropavl
  tobolsk: [68.2667, 58.2], // Q168782 Tobolsk
  chelyabinsk: [61.3758, 55.1547], // Q906 Chelyabinsk
  katerynoslav: [35.04, 48.4675], // Q48256 Dnipro
  oleksandrivsk: [35.1175, 47.85], // Q157835 Zaporizhzhia
  berdiansk: [36.7889, 46.7556], // Q33292 Berdiansk
  melitopol: [35.3675, 46.8489], // Q33349 Melitopol
  mariupol: [37.5494, 47.0958], // Q37133 Mariupol
  kremenchuk: [33.4039, 49.0631], // Q156724 Kremenchuk
  kryvyiRih: [33.39, 47.91], // Q157137 Kryvyi Rih
  yelysavethrad: [32.2667, 48.5], // Q158292 Kropyvnytskyi
  daugavpils: [26.5356, 55.875], // Q80021 Daugavpils
  rostov: [39.71, 47.2225], // Q908 Rostov-on-Don
  sevastopol: [33.5225, 44.605], // Q7525 Sevastopol
  kerch: [36.4711, 45.3619], // Q157065 Kerch
  chernihiv: [31.2947, 51.4939], // Q157053 Chernihiv
  poltava: [34.5514, 49.5894], // Q156747 Poltava
  mtsensk: [36.5667, 53.2833], // Q162698 Mtsensk
  yelets: [38.4667, 52.6167], // Q102346 Yelets
  tula: [37.6167, 54.2], // Q2770 Tula, Russia
  krasnoyeSelo: [30.0833, 59.7333], // Q155587 Krasnoye Selo
  vologda: [39.9, 59.2167], // Q1957 Vologda
  vyatka: [49.6833, 58.6], // Q5384 Kirov, Kirov Oblast
  kotlas: [46.6333, 61.25], // Q155455 Kotlas
  shenkursk: [42.9, 62.1], // Q198299 Shenkursk
  onega: [38.0833, 63.9167], // Q176592 Onega, Russia
  sarapul: [53.8, 56.4667], // Q193505 Sarapul
  glazov: [52.6667, 58.1333], // Q134433 Glazov
  kungur: [56.9333, 57.4333], // Q155974 Kungur
  sterlitamak: [55.9614, 53.6194], // Q196489 Sterlitamak
  bugulma: [52.7975, 54.5364], // Q132806 Bugulma
  chistopol: [50.6261, 55.3647], // Q198102 Chistopol
  merv: [61.8344, 37.6069], // Q5713 Mary, Turkmenistan
  chardzhou: [63.5667, 39.0833], // Q487684 Türkmenabat
  aktobe: [57.2297, 50.2836], // Q477232 Aktobe
  verkhneudinsk: [107.6, 51.8333], // Q6816 Ulan-Ude
  armavir: [41.1167, 45], // Q15767 Armavir, Russia
  grozny: [45.6986, 43.3125], // Q5196 Grozny
  vladikavkaz: [44.6775, 43.04], // Q5239 Vladikavkaz
  kizlyar: [46.7139, 43.8547], // Q145810 Kizlyar
  krasnoyarsk: [92.8719, 56.0089], // Q919 Krasnoyarsk
  novonikolaevsk: [82.95, 55.05], // Q883 Novosibirsk
  nikolayevsk: [48.8, 52.0167], // Q184220 Pugachyov
  penza: [45, 53.2], // Q5540 Penza
  saratov: [46.035, 51.53], // Q5332 Saratov
  kamyshin: [45.4, 50.0833], // Q144170 Kamyshin
  guryev: [51.8833, 47.1167], // Q486913 Atyrau
  tikhoretsk: [40.1333, 45.8667], // Q196658 Tikhoretsk
  babruysk: [29.2333, 53.15], // Q207294 Babruysk
  barysaw: [28.5, 54.2333], // Q19313 Barysaw
  polotsk: [28.8, 55.4833], // Q200797 Polotsk
  korosten: [28.6333, 50.95], // Q158904 Korosten
  zhytomyr: [28.6667, 50.25], // Q156713 Zhytomyr
  kamianets: [26.5833, 48.6833], // Q193965 Kamianets-Podilskyi
  proskuriv: [27, 49.4167], // Q156717 Khmelnytskyi
  rivne: [26.2519, 50.6192], // Q156739 Rivne
  pinsk: [26.1031, 52.1153], // Q204150 Pinsk
  lida: [25.2958, 53.8956], // Q241475 Lida
  baranavichy: [26.0167, 53.1333], // Q237655 Baranavichy
  grodno: [23.8333, 53.6667], // Q181376 Grodno
  vitebsk: [30.2056, 55.1917], // Q102217 Vitebsk
  smolensk: [32.0453, 54.7828], // Q2337 Smolensk
  bryansk: [34.3667, 53.2425], // Q2801 Bryansk
  yakutsk: [129.73, 62.03], // Q6610 Yakutsk
  nikolayevskAmur: [140.7333, 53.1333], // Q173037 Nikolayevsk-on-Amur
  okhotsk: [143.2594, 59.3675], // Q648799 Okhotsk
  petropavlovskK: [158.65, 53.0167], // Q7951 Petropavlovsk-Kamchatsky
  spassk: [132.8167, 44.6], // Q196446 Spassk-Dalny
  iman: [133.7333, 45.9333], // Q134760 Dalnerechensk
  nikolskU: [131.9667, 43.8], // Q196934 Ussuriysk
  jelgava: [23.7139, 56.6483], // Q179830 Jelgava
  cesis: [25.2667, 57.3167], // Q107582 Cēsis
  rezekne: [27.3427, 56.5127], // Q180379 Rēzekne
  kherson: [32.625, 46.6425], // Q156732 Kherson
  mykolaiv: [31.995, 46.975], // Q41572 Mykolaiv
  kakhovka: [33.475, 46.7978], // Q995152 Kakhovka
  perekop: [33.6928, 46.1617], // Q532838 Perekop
  kyiv: [30.5233, 50.45], // Q1899 Kyiv
  kharkiv: [36.2311, 49.9925], // Q42308 Kharkiv
  odesa: [30.7325, 46.4842], // Q1874 Odesa
  riga: [24.1064, 56.9489], // Q1773 Riga
  minsk: [27.5586, 53.9006], // Q2280 Minsk
  vilnius: [25.28, 54.6872], // Q216 Vilnius
  luga: [29.85, 58.7333], // Q15322 Luga, Leningrad Oblast (위키데이터)
  krasnovodsk: [52.9667, 40.0167], // Q488987 Türkmenbaşy, Turkmenistan
  novorossiysk: [37.7667, 44.7167], // Q15760 Novorossiysk (위키데이터)
  mozyr: [29.25, 52.05], // Q386487 Mazyr
  huliaipole: [36.2667, 47.65], // Q640649 Huliaipole
  nikopol: [34.4, 47.5667], // Q156760 Nikopol, Ukraine
  // ── S5~S9·전투(2026-12-15 이어받은 구현이 더함, 같은 방법: 위키백과 API en, 볼로차옙카는 위키데이터 P625) ──
  tbilisi: [44.7925, 41.7225], // Q994 Tbilisi
  yerevan: [44.5128, 40.1778], // Q1953 Yerevan
  batumi: [41.6417, 41.6458], // Q25475 Batumi
  gyumri: [43.8475, 40.7894], // Q199500 Gyumri
  aparan: [44.3572, 40.5891], // Q39618 Aparan
  hrazdan: [44.7667, 40.5], // Q31610 Hrazdan
  ashtarak: [44.3617, 40.2975], // Q39510 Ashtarak
  ganja: [46.3606, 40.6828], // Q131290 Ganja, Azerbaijan
  kronstadt: [29.7747, 59.9908], // Q155863 Kronstadt
  volochayevka: [134.5783, 48.5633], // Q1266529 Volochayevka-2 (위키데이터)
  spasskDalny: [132.8167, 44.6], // Q196446 Spassk-Dalny
  bikin: [134.2667, 46.8167], // Q105056 Bikin
  grodekovo: [131.3833, 44.4], // Q647678 Pogranichny, Primorsky Krai (옛 그로데코보)
  sretensk: [117.7167, 52.25], // Q196469 Sretensk
  nerchinsk: [116.5556, 51.9944], // Q146043 Nerchinsk
  mogocha: [119.7667, 53.7333], // Q159134 Mogocha
  ayan: [138.1681, 56.4583], // Q412044 Ayan, Russia
  lepsinsk: [80.6167, 45.5286], // Q279568 Lepsy
  sarkand: [79.9186, 45.41], // Q1340535 Sarkand
  taldykorgan: [78.3667, 45.0167], // Q491102 Taldykorgan
  ustTsilma: [52.15, 65.4333], // Q2573267 Ust-Tsilma
  medvezhyegorsk: [34.4667, 62.9], // Q158411 Medvezhyegorsk
  bataysk: [39.7333, 47.1667], // Q104649 Bataysk
  elista: [44.2667, 46.3167], // Q3977 Elista
  svyatoyKrest: [44.1667, 44.7833], // Q132832 Budyonnovsk (옛 스뱌토이 크레스트)
  lagan: [47.3658, 45.3908], // Q156614 Lagan, Russia
  salsk: [41.5833, 46.4333], // Q193473 Salsk
  yeysk: [38.2733, 46.7111], // Q135616 Yeysk
  oleshky: [32.7167, 46.6167], // Q207105 Oleshky
  henichesk: [34.8, 46.1667], // Q761130 Henichesk
  vasylivka: [35.2819, 47.4431], // Q712272 Vasylivka
  orikhiv: [35.7833, 47.5667], // Q521105 Orikhiv
  polohy: [36.25, 47.4833], // Q368856 Polohy
  tokmak: [35.7056, 47.2556], // Q760235 Tokmak
  warsaw: [21.0111, 52.23], // Q270 Warsaw
  radzymin: [21.1833, 52.4167], // Q609246 Radzymin
  modlin: [20.7167, 52.4333], // Q690039 Nowy Dwór Mazowiecki (모들린 요새 곁)
  plock: [19.7, 52.55], // Q104725 Płock
  wloclawek: [19.0681, 52.6592], // Q106681 Włocławek
  mlawa: [20.3667, 53.1167], // Q983868 Mława
  deblin: [21.8653, 51.5625], // Q983732 Dęblin
  kock: [22.45, 51.65], // Q991819 Kock
  wlodawa: [23.55, 51.55], // Q751076 Włodawa
  hrubieszow: [23.8833, 50.8167], // Q924103 Hrubieszów
  sokal: [24.2833, 50.4833], // Q1000927 Sokal
  brody: [25.1477, 50.0831], // Q465104 Brody
  zolochiv: [24.9031, 49.8075], // Q623594 Zolochiv, Lviv Oblast
  lviv: [24.0322, 49.8425], // Q36036 Lviv
  rohatyn: [24.6167, 49.4167], // Q156821 Rohatyn
  halych: [24.7286, 49.1247], // Q146450 Halych
  ternopil: [25.6, 49.5667], // Q156743 Ternopil
  komarow: [23.4833, 50.6333], // Q2648217 Komarów-Osada
  brest: [23.6569, 52.1347], // Q140147 Brest, Belarus
  bialystok: [23.1456, 53.1353], // Q761 Białystok
  olevsk: [27.65, 51.2167], // Q913143 Olevsk
  zviahel: [27.6333, 50.5833], // Q149024 Zviahel
  shepetivka: [27.0667, 50.1833], // Q161965 Shepetivka
  starokostiantyniv: [27.2208, 49.7556], // Q997429 Starokostiantyniv
  bar: [27.6761, 49.075], // Q737925 Bar, Ukraine
  kalinkavichy: [29.3333, 52.125], // Q937344 Kalinkavichy
  // 반영(2026-12-16) 더함: S2 스타브로폴 둘레·S3 폴란드 전선·S6 실카강 유역
  novogrudok: [25.8167, 53.5833], // Q278743 Novogrudok
  przemysl: [22.7667, 49.7833], // Q208473 Przemyśl
  ivanoFrankivsk: [24.7106, 48.9228], // Q156726 Ivano-Frankivsk
  kolomyia: [25.0403, 48.5306], // Q52193 Kolomyia
  drohobych: [23.5, 49.35], // Q158821 Drohobych
  sambir: [23.2028, 49.5167], // Q156593 Sambir
  lutsk: [25.3358, 50.75], // Q7550 Lutsk
  dubno: [25.735, 50.3931], // Q932184 Dubno
  kovel: [24.7167, 51.2167], // Q156704 Kovel
  sarny: [26.6058, 51.3372], // Q997512 Sarny
  maladzyechna: [26.8572, 54.3208], // Q201203 Maladzyechna
  hlybokaye: [27.6833, 55.1333], // Q954114 Hlybokaye
  stowbtsy: [26.7333, 53.4833], // Q201421 Stowbtsy
  zhovkva: [23.9767, 50.055], // Q864836 Zhovkva
  borzya: [116.5167, 50.3833], // Q105372 Borzya
  olovyannaya: [115.5667, 50.9333], // Q4333966 Olovyannaya
  karymskoye: [114.3333, 51.6], // Q906827 Karymskoye
  svetlograd: [42.85, 45.35], // Q193604 Svetlograd
  kursavka: [42.5, 44.45], // Q3334753 Kursavka
  mineralnyeVody: [43.1333, 44.2167], // Q158936 Mineralnye Vody
  nevinnomyssk: [41.9333, 44.6333], // Q165806 Nevinnomyssk
  kislovodsk: [42.7167, 43.9167], // Q153676 Kislovodsk
};
