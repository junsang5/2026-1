/* ============================================================
   건축환경계획 Study Site — Shared App Logic (vanilla JS, no deps)
   Single source of truth for lecture list + all interactivity.
   Mirrors the OSTEP study-site engine; data swapped for Lec 6–10.
   ============================================================ */
(function () {
  "use strict";

  // ---- Single source of truth: lecture list ----
  const LECTURES = [
    { num: 6,  slug: "06-ventilation-1",   file: "06-ventilation-1.html",   en: "Indoor Air Quality & Ventilation I",  ko: "실내 공기질과 환기 (1)", grp: "Air · Ventilation" },
    { num: 7,  slug: "07-ventilation-2",   file: "07-ventilation-2.html",   en: "Indoor Air Quality & Ventilation II", ko: "실내 공기질과 환기 (2)", grp: "Air · Ventilation" },
    { num: 8,  slug: "08-lighting",        file: "08-lighting.html",        en: "Fundamentals of Architectural Lighting", ko: "건축 조명의 기초",   grp: "Lighting" },
    { num: 9,  slug: "09-acoustics",       file: "09-acoustics.html",       en: "Fundamentals of Acoustics",           ko: "음향의 기초",        grp: "Acoustics" },
    { num: 10, slug: "10-acoustic-design", file: "10-acoustic-design.html", en: "Acoustic Design",                     ko: "음향 설계",          grp: "Acoustics" },
  ];
  window.AENV_LECTURES = LECTURES;

  // ---- Glossary (single source of truth) ----
  // {term, ko, def, lec, aliases}. Aliases curated to avoid over-matching.
  var GLOSSARY = [
    // ── L6 IAQ & Ventilation I ──
    { term:"Indoor Air Quality", ko:"실내 공기질", lec:6, aliases:["indoor air quality","IAQ","실내공기질"], def:"건물 내부 공기의 오염물질 농도 등으로 평가되는 공기의 질로, 재실자의 건강·쾌적과 직결된다." },
    { term:"Air change rate", ko:"공기교환율(환기회수)", lec:6, aliases:["air change rate","air exchange rate","ACH","공기교환율","환기회수","환기율"], def:"단위 시간당 실내 공기가 외기로 교체되는 횟수. \\( \\lambda = Q/V \\) (회/h)."},
    { term:"Mass balance", ko:"질량보존(물질수지)", lec:6, aliases:["mass balance","질량보존","물질수지"], def:"실내 오염물질 농도를 유입·유출·발생의 균형으로 기술하는 보존식." },
    { term:"Steady-state concentration", ko:"정상상태 농도", lec:6, aliases:["steady-state concentration","정상상태 농도"], def:"\\( dC/dt=0 \\)일 때의 실내 농도. \\( C_{ss} = P\\,C_{out} + \\tfrac{E}{\\lambda V} \\)."},
    { term:"Penetration factor", ko:"침투계수", lec:6, aliases:["penetration factor","침투계수"], def:"외기 오염물질이 외피를 통과해 실내로 들어오는 비율(0~1)을 나타내는 계수 P." },
    { term:"Ventilation", ko:"환기", lec:6, aliases:["ventilation","환기"], def:"창·팬 등 계획된 개구부를 통해 외기를 실내로 의도적으로 도입하는 것." },
    { term:"Infiltration", ko:"침기(공기누설)", lec:6, aliases:["infiltration","air leakage","침기","틈새바람","누기"], def:"외피의 균열·틈새를 통한 비의도적 외기 유입(공기 누설)." },
    { term:"Mechanical ventilation", ko:"기계환기", lec:6, aliases:["mechanical ventilation","forced ventilation","기계환기","강제환기"], def:"팬·급기구·배기구를 이용해 공기를 강제로 이동시키는 의도적 환기 방식." },
    { term:"Natural ventilation", ko:"자연환기", lec:6, aliases:["natural ventilation","자연환기"], def:"풍압·온도차 등 자연적 압력차로 개구부를 통해 공기를 교환하는 환기 방식." },
    { term:"Sick building syndrome", ko:"새집증후군", lec:6, aliases:["sick building syndrome","SBS","새집증후군"], def:"건물을 떠나면 사라지는 비특이적 불편·자극 증상의 집합." },
    { term:"Volatile organic compounds", ko:"휘발성 유기화합물", lec:6, aliases:["volatile organic compounds","VOCs","휘발성유기화합물"], def:"건축자재·가구·제품에서 방출되는 휘발성 유기 가스의 총칭(수백 종)." },
    { term:"Particulate matter", ko:"미세먼지(입자상물질)", lec:6, aliases:["particulate matter","PM10","PM2.5","미세먼지","입자상물질"], def:"공기 중 고체·액체 미세입자. 크기에 따라 PM10·PM2.5 등으로 구분." },
    { term:"Formaldehyde", ko:"포름알데히드", lec:6, aliases:["formaldehyde","HCHO","포름알데히드"], def:"건축자재 등에서 방출되는 대표적 알데히드계 실내 오염물질." },
    { term:"Radon", ko:"라돈", lec:6, aliases:["radon","라돈"], def:"토양에서 침투하는 자연 방사성 가스 오염물질." },
    { term:"ASHRAE Standard 62", ko:"ASHRAE 환기기준", lec:6, aliases:["ASHRAE Standard 62","ASHRAE 62.1","ASHRAE 62.2","Standard 62"], def:"허용 가능한 실내 공기질을 위한 최소 환기율을 규정한 표준(62.1 상업·62.2 주거)." },
    { term:"Stack effect", ko:"연돌효과", lec:6, aliases:["stack effect","chimney effect","buoyancy effect","연돌효과","굴뚝효과"], def:"내외 온도차로 인한 공기밀도(부력) 차이가 건물을 굴뚝처럼 작동시켜 수직 공기흐름을 만드는 현상." },
    { term:"Bernoulli effect", ko:"베르누이 효과", lec:6, aliases:["bernoulli effect","베르누이 효과"], def:"유체 속도가 커지면 정압이 낮아지는 현상으로 지붕·상부 환기에 이용." },
    { term:"Solar chimney", ko:"솔라침니(태양굴뚝)", lec:6, aliases:["solar chimney","솔라침니","태양굴뚝"], def:"상부 공기를 가열해 수직 온도차를 키워 연돌효과 환기를 증대시키는 장치." },

    // ── L7 IAQ & Ventilation II ──
    { term:"Neutral pressure level", ko:"중성대", lec:7, aliases:["neutral pressure level","neutral plane","NPL","중성대","중성면"], def:"건물에서 내외 압력차가 0이 되는 높이로, 그 위·아래로 유입·유출 방향이 갈리는 경계." },
    { term:"Wind pressure coefficient", ko:"풍압계수", lec:7, aliases:["wind pressure coefficient","pressure coefficient","풍압계수"], def:"동압을 표면압으로 환산하는 무차원 계수(Cp). 풍상면은 +, 풍하면은 − 값을 가짐." },
    { term:"Velocity pressure", ko:"동압", lec:7, aliases:["velocity pressure","dynamic pressure","동압"], def:"베르누이식의 속도 성분 ½ρU²로 표현되는 바람의 압력." },
    { term:"Blower door test", ko:"블로어 도어 시험", lec:7, aliases:["blower door test","blower door","fan pressurization test","블로어 도어 시험"], def:"출입문에 팬을 설치해 실내외 압력차를 만들며 누설 풍량을 측정, 기밀성능을 정량화하는 시험." },
    { term:"Effective leakage area", ko:"유효누설면적", lec:7, aliases:["effective leakage area","유효누설면적","ELA"], def:"블로어 도어 결과로부터 산정한 등가 누설 개구면적(A_L)." },
    { term:"Discharge coefficient", ko:"유출계수(유량계수)", lec:7, aliases:["discharge coefficient","flow coefficient","유출계수","유량계수"], def:"개구부 통과 유동의 실제/이론 유량비를 나타내는 무차원 계수(C_D)." },
    { term:"Effective area", ko:"실효면적", lec:7, aliases:["effective area","종합실효면적","실효면적"], def:"유량계수와 개구면적의 곱 αA. 병렬은 합, 직렬은 역제곱합으로 합성되는 환기 통로의 유효 크기." },
    { term:"Cross ventilation", ko:"관류환기", lec:7, aliases:["cross ventilation","through ventilation","관류환기"], def:"마주 보는 양면 개구를 통해 바람이 실을 가로질러 통과하는 가장 효과적인 자연환기 방식." },
    { term:"Required ventilation rate", ko:"필요환기량", lec:7, aliases:["required ventilation rate","ventilation requirement","필요환기량"], def:"오염물질·발열·수증기를 허용 수준으로 유지하기 위해 필요한 환기량(여러 값 중 최댓값 채택)." },
    { term:"Heat recovery ventilator", ko:"열회수 환기장치", lec:7, aliases:["heat recovery ventilator","energy recovery ventilator","HRV","ERV","전열교환기","열회수 환기장치"], def:"급기·배기를 섞지 않고 코어에서 배기의 열을 회수해 신선 외기를 예열/예냉하는 환기장치." },
    { term:"Economizer", ko:"외기냉방(이코노마이저)", lec:7, aliases:["economizer","free cooling","air-side economizer","외기냉방","이코노마이저"], def:"외기온도가 낮을 때 외기 도입량을 늘려 냉동기 없이 냉방하는 방식." },

    // ── L8 Architectural Lighting ──
    { term:"Luminous flux", ko:"광속", lec:8, aliases:["luminous flux","lumen","광속"], def:"광원이 모든 방향으로 방출하는 빛의 총량(단위 lm)." },
    { term:"Luminous intensity", ko:"광도", lec:8, aliases:["luminous intensity","candela","광도"], def:"특정 방향으로의 단위 입체각당 광속(단위 cd)." },
    { term:"Illuminance", ko:"조도", lec:8, aliases:["illuminance","lux","조도"], def:"면의 한 점에 입사하는 광속의 면적 밀도(단위 lx = lm/m²)." },
    { term:"Luminance", ko:"휘도", lec:8, aliases:["luminance","휘도"], def:"특정 방향에서 본 단위 투영면적당 광도로, 표면의 밝기(단위 cd/m²)." },
    { term:"Inverse-square law", ko:"역제곱 법칙", lec:8, aliases:["inverse-square law","역제곱 법칙"], def:"점광원의 조도가 거리의 제곱에 반비례한다는 법칙 \\( E = I/d^2 \\)."},
    { term:"Lambert's cosine law", ko:"람베르트 코사인 법칙", lec:8, aliases:["lambert's cosine law","cosine law","람베르트 코사인 법칙"], def:"면의 조도가 입사각의 코사인에 비례한다는 법칙 \\( E = E_0\\cos\\theta \\)."},
    { term:"Visible light", ko:"가시광선", lec:8, aliases:["visible light","visible spectrum","가시광선"], def:"인간 눈에 보이는 약 380~780 nm 파장의 전자기 복사." },
    { term:"Color temperature", ko:"색온도", lec:8, aliases:["color temperature","colour temperature","CCT","색온도"], def:"광원의 빛 색감을 흑체 온도(K)로 표현한 값. 낮으면 따뜻한 색, 높으면 차가운 색." },
    { term:"Color rendering index", ko:"연색성", lec:8, aliases:["color rendering index","CRI","연색성"], def:"광원이 기준광 대비 물체 색을 자연스럽게 재현하는 정도(0~100)." },
    { term:"Cone cell", ko:"추상체", lec:8, aliases:["cone cell","cones","추상체","photopic","명소시"], def:"밝은 빛(명소시)에서 작동하며 색을 감지하는 망막 광수용체." },
    { term:"Rod cell", ko:"간상체", lec:8, aliases:["rod cell","rods","간상체","scotopic","암소시"], def:"어두운 빛(암소시)에서 작동하며 색을 구분하지 못하는 망막 광수용체." },
    { term:"Glare", ko:"눈부심", lec:8, aliases:["glare","눈부심","disability glare","discomfort glare"], def:"불쾌하거나 시각을 방해할 정도로 밝은 광원·반사로 인한 시지각 장애." },
    { term:"Solid angle", ko:"입체각", lec:8, aliases:["solid angle","steradian","입체각"], def:"구 표면의 가로챈 면적을 반지름 제곱으로 나눈 3차원 각(\\( \\omega = A/d^2 \\), 단위 sr)."},
    { term:"Spectral power distribution", ko:"분광분포", lec:8, aliases:["spectral power distribution","SPD","분광분포"], def:"광원이 파장별로 방출하는 빛의 세기 분포." },
    { term:"Light/dark adaptation", ko:"명·암순응", lec:8, aliases:["dark adaptation","light adaptation","명순응","암순응"], def:"눈이 새로운 빛 조건에 적응하는 과정(암순응 약 30분, 명순응 약 5분)." },
    { term:"Veiling reflection", ko:"베일링 반사", lec:8, aliases:["veiling reflection","veiling reflectance","베일링 반사"], def:"광원의 반사상이 과업면 휘도보다 밝아 세부를 가리는 현상." },

    // ── L9 Fundamentals of Acoustics ──
    { term:"Sound", ko:"음(소리)", lec:9, aliases:["sound wave","longitudinal wave","음파","종파"], def:"매질 분자가 진행 방향과 같은 방향으로 진동하며 전달되는 종파." },
    { term:"Wave equation", ko:"파동식", lec:9, aliases:["wave equation","파동식"], def:"음속·주파수·파장의 관계로 \\( v = f\\lambda \\) 로 표현된다."},
    { term:"Frequency", ko:"주파수", lec:9, aliases:["frequency","주파수"], def:"1초 동안 한 주기가 반복되는 횟수(단위 Hz)." },
    { term:"Wavelength", ko:"파장", lec:9, aliases:["wavelength","파장"], def:"한 주기에 해당하는 공간상의 길이로 \\( \\lambda = v/f \\)."},
    { term:"Sound power", ko:"음향파워", lec:9, aliases:["sound power","sound power level","PWL","음향파워","음향파워레벨"], def:"음원이 단위시간당 방출하는 총 음에너지로 거리와 무관하다(단위 W)." },
    { term:"Sound intensity", ko:"음의 세기", lec:9, aliases:["sound intensity","sound intensity level","SIL","음의 세기"], def:"단위면적을 단위시간당 통과하는 음에너지 밀도(단위 W/m²)." },
    { term:"Sound pressure level", ko:"음압레벨", lec:9, aliases:["sound pressure level","sound pressure","SPL","음압레벨","음압"], def:"기준 음압과의 비에 로그를 취한 값. \\( L_p = 20\\log_{10}(P/P_0) \\)."},
    { term:"Decibel", ko:"데시벨", lec:9, aliases:["decibel","dB","데시벨"], def:"기준값과의 비율에 로그를 취한 음의 레벨 단위." },
    { term:"Logarithmic level addition", ko:"레벨의 로그 합산", lec:9, aliases:["logarithmic level addition","dB addition","레벨 합산","레벨의 로그 합산"], def:"\\( L = 10\\log_{10}\\!\\left(10^{L_1/10}+10^{L_2/10}\\right) \\); 동일 음원 2개는 +3 dB."},
    { term:"Threshold of audibility", ko:"최소가청치", lec:9, aliases:["threshold of audibility","최소가청치","가청 한계"], def:"1000 Hz에서 \\( I=10^{-12}\\,\\text{W/m}^2 \\), \\( P=2\\times10^{-5}\\,\\text{Pa} \\)로 레벨 0 dB이 되는 지점."},
    { term:"Audible range", ko:"가청 범위", lec:9, aliases:["audible range","hearing range","가청 범위","가청주파수"], def:"사람이 들을 수 있는 약 20 Hz ~ 20 kHz의 주파수 범위." },
    { term:"Loudness level", ko:"라우드니스 레벨", lec:9, aliases:["loudness level","phon","sone","라우드니스","폰"], def:"등청감을 나타내는 단위. phon은 1000 Hz에서 dB 값과 같고, sone은 크기를 선형으로 표현." },
    { term:"Equal-loudness contour", ko:"등청감 곡선", lec:9, aliases:["equal-loudness contour","A-weighting","등청감 곡선","등감곡선"], def:"같은 크기로 들리는 주파수–음압 점을 이은 곡선으로 A특성(dB(A))의 근거." },
    { term:"Absorption coefficient", ko:"흡음률", lec:9, aliases:["absorption coefficient","absorptance","흡음률"], def:"표면에 입사한 음에너지 중 반사되지 않는 비율(α). τ+α+ρ=1." },
    { term:"Transmission coefficient", ko:"투과율", lec:9, aliases:["transmission coefficient","transmittance","투과율"], def:"물체를 통과한 음에너지의 비(τ)로 차음 성능을 좌우한다." },
    { term:"Octave band", ko:"옥타브밴드", lec:9, aliases:["octave band","옥타브밴드"], def:"상한 주파수가 하한의 2배가 되는 주파수 대역. 대표값은 기하중심 주파수 f_c." },
    { term:"Noise rating", ko:"소음 평가지수", lec:9, aliases:["noise rating","NR curve","소음 평가지수"], def:"소음 스펙트럼의 방해 정도를 단일값으로 나타낸 지수(NR)." },

    // ── L10 Acoustic Design ──
    { term:"Reverberation", ko:"잔향", lec:10, aliases:["reverberation","reverb","잔향"], def:"음원이 멈춘 뒤 다중 반사음이 겹쳐 소리가 서서히 감쇠하는 현상." },
    { term:"Reverberation time", ko:"잔향시간", lec:10, aliases:["reverberation time","RT60","잔향시간"], def:"음원 정지 후 음압레벨이 60 dB 감쇠하는 데 걸리는 시간." },
    { term:"Sabine's formula", ko:"세이빈 식", lec:10, aliases:["sabine's formula","sabine equation","sabine","세이빈 식"], def:"잔향시간을 \\( RT = \\tfrac{0.16\\,V}{A} \\) 로 구하는 식(\\( A = \\sum S\\alpha \\))."},
    { term:"Noise reduction coefficient", ko:"흡음감소계수", lec:10, aliases:["noise reduction coefficient","NRC","흡음감소계수"], def:"250·500·1000·2000 Hz 흡음률의 평균으로 나타낸 단일 흡음 지표." },
    { term:"Echo", ko:"에코(반향)", lec:10, aliases:["echo","에코","반향"], def:"경로차 약 17 m(0.05 s) 이상 늦은 반사음이 분리되어 들리는 음향 결함." },
    { term:"Flutter echo", ko:"플러터 에코", lec:10, aliases:["flutter echo","flutter","플러터 에코"], def:"마주보는 평행벽 사이에 음이 갇혀 반복 반사되며 떨리듯 들리는 결함." },
    { term:"Bass ratio", ko:"저음비", lec:10, aliases:["bass ratio","저음비"], def:"저주파와 중·고주파 잔향시간의 비로 음의 따뜻함을 나타내는 지표." },
    { term:"Early decay time", ko:"초기감쇠시간", lec:10, aliases:["early decay time","EDT","초기감쇠시간"], def:"충격응답에서 −10 dB까지의 감쇠시간을 6배한, 주관적 잔향감 지표." },
    { term:"Clarity", ko:"명료도(C80)", lec:10, aliases:["clarity","C80","명료도"], def:"초기 80 ms와 이후 에너지의 비(C80)로 음의 또렷함을 나타냄." },
    { term:"Initial time delay gap", ko:"초기시간지연차", lec:10, aliases:["initial time delay gap","ITDG","초기시간지연차"], def:"직접음과 첫 반사음의 시간차로 공간의 친밀감을 나타내는 지표." },
    { term:"Transmission loss", ko:"투과손실", lec:10, aliases:["transmission loss","투과손실"], def:"벽 양쪽 음압레벨의 차이로 나타낸 공기전달음 차음 성능(dB)." },
    { term:"Sound transmission class", ko:"차음등급", lec:10, aliases:["sound transmission class","STC","차음등급"], def:"조립체의 공기전달음 차단 성능을 나타내는 단일 숫자 등급." },
    { term:"Mass law", ko:"질량법칙", lec:10, aliases:["mass law","질량법칙"], def:"면밀도나 주파수가 2배일 때 투과손실이 약 6 dB 증가한다는 차음 근사 법칙." },
    { term:"Articulation index", ko:"명료도지수", lec:10, aliases:["articulation index","명료도지수"], def:"알아듣는 음절/전체 음절의 비로 사무실 음성 프라이버시를 평가하는 지표." },
    { term:"Speech privacy", ko:"음성 프라이버시", lec:10, aliases:["speech privacy","음성 프라이버시"], def:"인접 공간에서 말의 의미를 알아듣지 못하도록 명료도를 낮춘 상태." },
  ];
  GLOSSARY.forEach(function (g, i) { g.id = "g" + i; });
  window.AENV_GLOSSARY = GLOSSARY;

  const LS_DONE = "aenv-study-done";
  const LS_THEME = "aenv-study-theme";

  function getDone() { try { return JSON.parse(localStorage.getItem(LS_DONE) || "[]"); } catch (e) { return []; } }
  function setDone(arr) { try { localStorage.setItem(LS_DONE, JSON.stringify(arr)); } catch (e) {} }
  function isDone(slug) { return getDone().indexOf(slug) !== -1; }
  function toggleDone(slug, on) {
    let d = getDone(); const i = d.indexOf(slug);
    if (on && i === -1) d.push(slug);
    if (!on && i !== -1) d.splice(i, 1);
    setDone(d);
  }

  // base path to reach site root from current page (lectures/* vs root)
  function rootPrefix() {
    return location.pathname.replace(/\\/g, "/").indexOf("/lectures/") !== -1 ? "../" : "";
  }

  // ---- Theme ----
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = t === "dark" ? "☀️" : "🌙";
  }
  function initTheme() {
    let t = null;
    try { t = localStorage.getItem(LS_THEME); } catch (e) {}
    if (!t) t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(t);
  }

  // ---- Sidebar ----
  function buildSidebar() {
    const host = document.getElementById("sidebar");
    if (!host) return;
    const prefix = rootPrefix();
    const current = document.body.getAttribute("data-lecture");
    const done = getDone();
    // Mobile drawer backdrop must live OUTSIDE the sidebar — otherwise it paints
    // above the sidebar's own links and intercepts taps (closing the drawer instead
    // of navigating). Append it to <body> so the sidebar (z-index 130) sits above it.
    if (!document.querySelector(".nav-backdrop")) {
      var bd = document.createElement("div");
      bd.className = "nav-backdrop";
      bd.setAttribute("data-nav-close", "");
      document.body.appendChild(bd);
    }
    let html = '<input class="nav-search" id="nav-search" type="search" placeholder="강의 검색…  ( / )" aria-label="강의 검색">';
    html += '<a class="nav-item" href="' + prefix + 'index.html"><span class="num">🏠</span><span>홈 · 전체 보기</span></a>';
    html += '<a class="nav-item' + (current === "map" ? " active" : "") + '" href="' + prefix + 'map.html"><span class="num">🗺️</span><span>전체 구조 한눈에</span></a>';
    html += '<a class="nav-item' + (current === "glossary" ? " active" : "") + '" href="' + prefix + 'glossary.html"><span class="num">📖</span><span>용어 사전</span></a>';
    html += '<a class="nav-item' + (current === "formulas" ? " active" : "") + '" href="' + prefix + 'formulas.html"><span class="num">🧮</span><span>수식 사전</span></a>';
    html += '<a class="nav-item' + (current === "examples" ? " active" : "") + '" href="' + prefix + 'examples.html"><span class="num">📝</span><span>예제 모음</span></a>';
    let lastGrp = "";
    LECTURES.forEach(function (l) {
      if (l.grp !== lastGrp) { html += '<h4>' + l.grp + '</h4>'; lastGrp = l.grp; }
      const active = (l.slug === current) ? " active" : "";
      const d = done.indexOf(l.slug) !== -1 ? " done" : "";
      html += '<a class="nav-item' + active + d + '" data-slug="' + l.slug + '" data-search="' + (l.num + ' ' + l.en + ' ' + l.ko).toLowerCase() + '" href="' + prefix + 'lectures/' + l.file + '">' +
              '<span class="num">' + l.num + '</span><span>' + l.en + '</span><span class="done-dot"></span></a>';
    });
    host.innerHTML = html;

    const search = document.getElementById("nav-search");
    if (search) {
      search.addEventListener("input", function () {
        const q = this.value.trim().toLowerCase();
        host.querySelectorAll(".nav-item[data-search]").forEach(function (el) {
          el.style.display = !q || el.getAttribute("data-search").indexOf(q) !== -1 ? "" : "none";
        });
      });
    }
  }

  // ---- In-page TOC ----
  function buildTOC() {
    const toc = document.getElementById("toc");
    const main = document.querySelector(".main");
    if (!toc || !main) return;
    const heads = main.querySelectorAll("h2, h3");
    if (!heads.length) { toc.style.display = "none"; return; }
    let html = '<h5>이 강의 목차</h5>';
    let n = 0;
    heads.forEach(function (h) {
      if (!h.id) h.id = "sec-" + (++n);
      const lvl = h.tagName === "H3" ? " lvl3" : "";
      const txt = (h.querySelector(".ko-title") ? h.querySelector(".ko-title").textContent : h.textContent).trim();
      html += '<a class="' + lvl.trim() + '" href="#' + h.id + '">' + txt + '</a>';
    });
    toc.innerHTML = html;

    const links = toc.querySelectorAll("a");
    const map = [];
    links.forEach(function (a) { const t = document.getElementById(a.getAttribute("href").slice(1)); if (t) map.push({ a: a, t: t }); });
    function onScroll() {
      let cur = null;
      map.forEach(function (m) { if (m.t.getBoundingClientRect().top <= 90) cur = m; });
      links.forEach(function (a) { a.classList.remove("active"); });
      if (cur) cur.a.classList.add("active");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---- Progress bar ----
  function initProgressBar() {
    const bar = document.getElementById("progress-bar");
    if (!bar) return;
    function upd() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    }
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd); upd();
  }

  // ---- Footer prev/next ----
  function buildFooterNav() {
    const host = document.getElementById("lec-footer");
    if (!host) return;
    const current = document.body.getAttribute("data-lecture");
    const idx = LECTURES.findIndex(function (l) { return l.slug === current; });
    if (idx === -1) return;
    const prev = LECTURES[idx - 1], next = LECTURES[idx + 1];
    function cell(l, dir, cls) {
      if (!l) return '<a class="' + cls + ' disabled"><span class="dir">' + dir + '</span><div class="ttl">—</div></a>';
      return '<a class="' + cls + '" href="' + l.file + '"><span class="dir">' + dir + '</span><div class="ttl">' + l.num + '. ' + l.en + '</div></a>';
    }
    host.innerHTML = cell(prev, "← 이전 강의", "prev") + cell(next, "다음 강의 →", "next");
  }

  // ---- Mark complete ----
  function initComplete() {
    const box = document.getElementById("mark-complete");
    if (!box) return;
    const slug = document.body.getAttribute("data-lecture");
    box.checked = isDone(slug);
    box.addEventListener("change", function () {
      toggleDone(slug, box.checked);
      const item = document.querySelector('.nav-item[data-slug="' + slug + '"]');
      if (item) item.classList.toggle("done", box.checked);
    });
  }

  // ---- Quiz engine ----
  function initQuiz() {
    document.querySelectorAll(".quiz").forEach(function (quiz) {
      var opts = quiz.querySelectorAll(".opt");
      var explain = quiz.querySelector(".explain");
      opts.forEach(function (opt) {
        opt.addEventListener("click", function () {
          if (quiz.classList.contains("answered")) return;
          quiz.classList.add("answered");
          opts.forEach(function (o) {
            o.classList.add("disabled");
            if (o.getAttribute("data-correct") === "1") o.classList.add("correct");
          });
          if (opt.getAttribute("data-correct") !== "1") opt.classList.add("wrong");
          if (explain) explain.classList.add("show");
        });
      });
    });
  }

  // ---- Fill-in-the-blank (click to reveal) ----
  function initBlanks() {
    document.querySelectorAll(".blank").forEach(function (b) {
      if (b.dataset.ready) return;
      b.dataset.ready = "1";
      var ans = b.getAttribute("data-a") || b.textContent.trim() || "?";
      b.dataset.ans = ans;
      b.textContent = "______";
      b.setAttribute("role", "button");
      b.setAttribute("title", "클릭하여 정답 확인");
      b.addEventListener("click", function () {
        if (b.classList.contains("revealed")) { b.classList.remove("revealed"); b.textContent = "______"; }
        else { b.classList.add("revealed"); b.textContent = b.dataset.ans; }
      });
    });
  }

  // ---- Accordion ----
  function initAccordion() {
    document.querySelectorAll(".acc-head").forEach(function (h) {
      h.addEventListener("click", function () { h.closest(".acc-item").classList.toggle("open"); });
    });
  }

  // ---- Tabs ----
  function initTabs() {
    document.querySelectorAll(".tabs").forEach(function (tabs) {
      const btns = tabs.querySelectorAll(".tab-btn");
      const panels = tabs.querySelectorAll(".tab-panel");
      btns.forEach(function (b, i) {
        b.addEventListener("click", function () {
          btns.forEach(function (x) { x.classList.remove("active"); });
          panels.forEach(function (x) { x.classList.remove("active"); });
          b.classList.add("active");
          if (panels[i]) panels[i].classList.add("active");
        });
      });
    });
  }

  // ---- Mobile drawer + keyboard ----
  function initChrome() {
    const ham = document.getElementById("hamburger");
    if (ham) ham.addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
    document.addEventListener("click", function (e) {
      if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-nav-close")) document.body.classList.remove("nav-open");
    });
    const tt = document.getElementById("theme-toggle");
    if (tt) tt.addEventListener("click", function () {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "dark" ? "light" : "dark";
      applyTheme(next); try { localStorage.setItem(LS_THEME, next); } catch (e) {}
    });
    document.addEventListener("keydown", function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
        if (e.key === "Escape") e.target.blur();
        return;
      }
      if (e.key === "/") { const s = document.getElementById("nav-search"); if (s) { e.preventDefault(); document.body.classList.add("nav-open"); s.focus(); } }
      const cur = document.body.getAttribute("data-lecture");
      const idx = LECTURES.findIndex(function (l) { return l.slug === cur; });
      if (idx === -1) return;
      if (e.key === "ArrowRight" && LECTURES[idx + 1]) location.href = LECTURES[idx + 1].file;
      if (e.key === "ArrowLeft" && LECTURES[idx - 1]) location.href = LECTURES[idx - 1].file;
    });
  }

  // ---- Glossary: auto-link terms + popover + glossary page ----
  var GLOSSARY_BY_ID = {};
  GLOSSARY.forEach(function (e) { GLOSSARY_BY_ID[e.id] = e; });
  var ALIAS_MAP = {}, RX_CI = null, RX_CS = null, glossReady = false, curPop = null;

  function isAcronym(a) { return /[A-Z]/.test(a) && !/[a-z]/.test(a); }

  function buildGlossaryIndex() {
    if (glossReady) return;
    var ci = [], cs = [];
    GLOSSARY.forEach(function (e) {
      (e.aliases || [e.term]).forEach(function (a) { ALIAS_MAP[a.toLowerCase()] = e; (isAcronym(a) ? cs : ci).push(a); });
    });
    function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
    function build(list, flags) {
      if (!list.length) return null;
      list.sort(function (x, y) { return y.length - x.length; });
      var parts = list.map(function (a) { return /[ㄱ-힝]/.test(a) ? esc(a) : "\\b" + esc(a) + "\\b"; });
      return new RegExp("(" + parts.join("|") + ")", flags);
    }
    RX_CI = build(ci, "gi");
    RX_CS = build(cs, "g");
    glossReady = true;
  }

  function collectGlossMatches(text) {
    var out = [];
    [RX_CI, RX_CS].forEach(function (rx) {
      if (!rx) return; rx.lastIndex = 0; var m;
      while ((m = rx.exec(text))) out.push({ s: m.index, e2: m.index + m[0].length, t: m[0] });
    });
    out.sort(function (a, b) { return a.s - b.s || (b.e2 - b.s) - (a.e2 - a.s); });
    return out;
  }

  function autoLinkGlossary() {
    var root = document.querySelector(".main");
    if (!root || !GLOSSARY.length) return;
    buildGlossaryIndex();
    var SKIP = "pre,code,svg,a,button,kbd,summary,h1,h2,h3,h4,.sim,.fib,.term,.blank,.gloss,script,style,.lec-hero,.chip,.qn,.stat,.gp-link,#glossary-list,.katex,.katex-display,.katex-mathml,.katex-html,.eqs";
    var linked = {};
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (!n.parentElement || n.parentElement.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var matches = collectGlossMatches(text), hits = [], lastEnd = -1;
      matches.forEach(function (mm) {
        if (mm.s < lastEnd) return;
        var e = ALIAS_MAP[mm.t.toLowerCase()];
        if (!e || linked[e.id]) return;
        hits.push({ s: mm.s, e2: mm.e2, e: e, t: mm.t }); linked[e.id] = true; lastEnd = mm.e2;
      });
      if (!hits.length) return;
      var frag = document.createDocumentFragment(), last = 0;
      hits.forEach(function (h) {
        if (h.s > last) frag.appendChild(document.createTextNode(text.slice(last, h.s)));
        var sp = document.createElement("span");
        sp.className = "gloss"; sp.setAttribute("data-id", h.e.id); sp.textContent = h.t;
        frag.appendChild(sp); last = h.e2;
      });
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  function hideGlossPop() { if (curPop) { curPop.remove(); curPop = null; } }
  function showGlossPop(el, e) {
    hideGlossPop();
    var pop = document.createElement("div");
    pop.className = "gloss-pop";
    var link = "";
    if (e.lec) {
      var L = LECTURES.find(function (x) { return x.num === e.lec; });
      if (L) link = '<a class="gp-link" href="' + rootPrefix() + "lectures/" + L.file + '">' + e.lec + "강에서 자세히 보기 →</a>";
    }
    pop.innerHTML = '<div class="gp-head"><span class="gp-term">' + e.term + '</span><span class="gp-ko">' + e.ko + "</span></div>" +
      '<div class="gp-def">' + e.def + "</div>" + link;
    document.body.appendChild(pop);
    var r = el.getBoundingClientRect();
    var top = r.bottom + window.scrollY + 8, left = r.left + window.scrollX;
    renderMath(pop);
    pop.style.top = top + "px"; pop.style.left = left + "px";
    var pr = pop.getBoundingClientRect();
    if (pr.right > window.innerWidth - 12) pop.style.left = Math.max(12, window.innerWidth - pr.width - 12) + window.scrollX + "px";
    if (pr.bottom > window.innerHeight - 12) pop.style.top = (r.top + window.scrollY - pr.height - 8) + "px";
    curPop = pop;
  }

  function initGlossary() {
    autoLinkGlossary();
    document.addEventListener("click", function (ev) {
      var g = ev.target.closest ? ev.target.closest(".gloss") : null;
      if (g) {
        var e = GLOSSARY_BY_ID[g.getAttribute("data-id")];
        if (e) { ev.preventDefault(); ev.stopPropagation(); showGlossPop(g, e); return; }
      }
      var tm = ev.target.closest ? ev.target.closest(".term") : null;
      if (tm) {
        var e2 = ALIAS_MAP[(tm.textContent || "").trim().toLowerCase()];
        if (e2) { ev.preventDefault(); ev.stopPropagation(); showGlossPop(tm, e2); return; }
      }
      if (curPop && !(ev.target.closest && ev.target.closest(".gloss-pop"))) hideGlossPop();
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") hideGlossPop(); });
    window.addEventListener("scroll", function () { hideGlossPop(); }, { passive: true });
  }

  function buildGlossaryPage() {
    var host = document.getElementById("glossary-list");
    if (!host) return;
    var byLec = {};
    GLOSSARY.forEach(function (e) { (byLec[e.lec] = byLec[e.lec] || []).push(e); });
    var lecs = Object.keys(byLec).sort(function (a, b) { return a - b; });
    var html = "";
    lecs.forEach(function (n) {
      var L = LECTURES.find(function (x) { return x.num == n; });
      html += '<h3 class="gloss-grp">' + n + "강 · " + (L ? L.en : "") + "</h3>";
      byLec[n].forEach(function (e) {
        var key = (e.term + " " + e.ko + " " + (e.aliases || []).join(" ")).toLowerCase();
        html += '<div class="gloss-entry" data-s="' + key + '">' +
          '<div class="ge-head"><span class="ge-term">' + e.term + '</span><span class="ge-ko">' + e.ko + "</span>" +
          (L ? '<a class="ge-lec" href="lectures/' + L.file + '">' + n + "강</a>" : "") + "</div>" +
          '<div class="ge-def">' + e.def + "</div></div>";
      });
    });
    host.innerHTML = html;
    var cnt = document.getElementById("gloss-count");
    if (cnt) cnt.textContent = GLOSSARY.length;
    var s = document.getElementById("gloss-search");
    if (s) s.addEventListener("input", function () {
      var q = this.value.trim().toLowerCase();
      host.querySelectorAll(".gloss-entry").forEach(function (el) {
        el.style.display = (!q || el.getAttribute("data-s").indexOf(q) !== -1) ? "" : "none";
      });
      host.querySelectorAll(".gloss-grp").forEach(function (h) {
        var any = false, nx = h.nextElementSibling;
        while (nx && !nx.classList.contains("gloss-grp")) { if (nx.style.display !== "none") { any = true; break; } nx = nx.nextElementSibling; }
        h.style.display = any ? "" : "none";
      });
    });
  }

  // ---- Index page rendering ----
  function buildIndex() {
    const grid = document.getElementById("lec-grid");
    if (!grid) return;
    const done = getDone();
    let html = "";
    LECTURES.forEach(function (l) {
      const d = done.indexOf(l.slug) !== -1 ? " done" : "";
      html += '<a class="lec-card' + d + '" href="lectures/' + l.file + '">' +
        '<span class="done-flag">✔</span>' +
        '<div class="top"><span class="badge">' + l.num + '</span>' +
        '<div><div class="grp">' + l.grp + '</div><h3>' + l.en + '</h3><div class="ko">' + l.ko + '</div></div></div>' +
        '<div class="desc">' + (l.desc || "") + '</div></a>';
    });
    grid.innerHTML = html;

    const total = LECTURES.length, n = LECTURES.filter(function (l) { return done.indexOf(l.slug) !== -1; }).length;
    const fill = document.getElementById("progress-fill");
    const txt = document.getElementById("progress-text");
    if (fill) fill.style.width = (n / total * 100) + "%";
    if (txt) txt.textContent = n + " / " + total + " 강 완료";
    const hsDone = document.getElementById("hs-done");
    if (hsDone) hsDone.textContent = n;
  }

  // descriptions for index cards
  const DESC = {
    "06-ventilation-1": "실내 공기질(IAQ) — 오염물질·발생원·건강영향과 새집증후군, 그리고 환기의 필요성과 종류.",
    "07-ventilation-2": "환기량 정량화 — 환기회수(ACH), 자연환기(풍압·연돌효과)와 기계환기(HRV/ERV), 필요환기량 계산.",
    "08-lighting": "빛과 조명의 기초 — 광속·광도·조도·휘도, 역제곱 법칙, 색온도·연색성, 눈과 시각.",
    "09-acoustics": "음향의 기초 — 음파·주파수·파장, 데시벨과 음압레벨, 레벨의 로그 합산, 가청 범위와 라우드니스.",
    "10-acoustic-design": "음향 설계 — 잔향시간(Sabine)·흡음률·NRC, 음향 결함, 차음(투과손실·STC·질량법칙).",
  };
  LECTURES.forEach(function (l) { l.desc = DESC[l.slug] || ""; });

  // ---- Math (KaTeX) — render BEFORE glossary auto-linking so it isn't touched ----
  function renderMath(root) {
    if (!window.renderMathInElement) return;
    root = root || document.querySelector(".main") || document.body;
    try {
      window.renderMathInElement(root, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false,
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"]
      });
    } catch (e) {}
  }

  // ---- boot ----
  function boot() {
    initTheme();
    renderMath();
    buildSidebar();
    buildTOC();
    buildFooterNav();
    initProgressBar();
    initComplete();
    initQuiz();
    initBlanks();
    initAccordion();
    initTabs();
    initGlossary();
    initChrome();
    buildIndex();
    buildGlossaryPage();
    renderMath();           // re-render: typeset math inside the injected glossary list
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
