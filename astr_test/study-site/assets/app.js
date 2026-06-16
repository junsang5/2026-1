/* ============================================================
   OS Study Site — Shared App Logic (vanilla JS, no deps)
   Single source of truth for lecture list + all interactivity.
   ============================================================ */
(function () {
  "use strict";

  // ---- Single source of truth: lecture list ----
  const LECTURES = [
    { num: 9,  slug: "09-rc-rahmen",     file: "09-rc-rahmen.html",     en: "RC Rahmen: Slabs & Beams",     ko: "철근콘크리트 라멘조 · 슬래브와 보",  grp: "철근콘크리트 구조" },
    { num: 10, slug: "10-columns-walls", file: "10-columns-walls.html", en: "Columns · Walls · Foundations", ko: "기둥 · 벽 · 기초 · 커튼월",        grp: "철근콘크리트 구조" },
    { num: 11, slug: "11-concrete",      file: "11-concrete.html",      en: "Concrete: Material & Placing", ko: "콘크리트 물성 · 타설 · 양생",      grp: "철근콘크리트 구조" },
    { num: 12, slug: "12-steel",         file: "12-steel.html",         en: "Steel Structure",              ko: "철골구조",                       grp: "철골 구조" },
    { num: 13, slug: "13-interior-cost", file: "13-interior-cost.html", en: "Interior · Cost · Scheduling",  ko: "인테리어 · 공사비 · 공정관리",     grp: "마감 · 적산 · 공정" },
    { num: 15, slug: "15-remodeling",    file: "15-remodeling.html",    en: "Remodeling & Demolition",      ko: "리모델링 · 증축 · 해체",          grp: "리모델링" },
  ];
  window.OS_LECTURES = LECTURES;

  // ---- Glossary (single source of truth) ----
  // {term: English canonical, ko: Korean, def: Korean definition, lec: lecture #, aliases: match strings}
  var GLOSSARY = [
    // L9 RC Rahmen — 슬래브와 보
    { term:"라멘구조", ko:"Rahmen / 기둥-보 골조", lec:9, aliases:["라멘구조","라멘","Rahmen","기둥-보"], def:"기둥과 보를 모멘트접합으로 일체화해 수직·수평하중에 저항하는 골조. 평면의 자율성과 큰 층고 확보에 유리(벽식과 대비)." },
    { term:"벽식구조", ko:"내력벽 구조", lec:9, aliases:["벽식구조","벽식"], def:"내력벽이 하중을 받는 구조. 아파트에 많이 쓰임. 시공이 단순하나 평면 변경이 어렵고 층고가 낮다." },
    { term:"모멘트접합", ko:"강접합", lec:9, aliases:["모멘트접합","강접합","강(모멘트)접합"], def:"부재를 강하게 일체화해 휨모멘트를 전달하는 접합. 콘크리트 구조는 기본적으로 모멘트접합." },
    { term:"핀접합", ko:"전단접합", lec:9, aliases:["핀접합","핀(전단)접합","핀(전단)"], def:"회전이 자유로워 모멘트를 전달하지 않고 전단력만 전달하는 접합." },
    { term:"1방향 슬래브", ko:"one-way slab", lec:9, aliases:["1방향 슬래브","1방향슬래브","1방향 슬라브"], def:"변장비가 2 이상이어서 사실상 단변 방향으로만 하중이 전달되는 슬래브." },
    { term:"2방향 슬래브", ko:"two-way slab", lec:9, aliases:["2방향 슬래브","2방향슬래브","2방향 슬라브"], def:"변장비가 2 이하여서 양방향으로 하중을 전달하는 슬래브." },
    { term:"변장비", ko:"aspect ratio λ", lec:9, aliases:["변장비"], def:"장변(Ly)/단변(Lx). λ가 클수록 단변 분담률↑. 단변 분담 Wx = λ⁴/(1+λ⁴)·w (λ=1→0.5w, λ=2→0.94w)." },
    { term:"주열대", ko:"column strip", lec:9, aliases:["주열대"], def:"기둥·보가 구속해 변형이 적고 부모멘트(상부 인장)가 큰 슬래브 구역. 폭은 대략 단변의 1/4." },
    { term:"중간대", ko:"middle strip", lec:9, aliases:["중간대"], def:"처짐이 발생하고 정모멘트(하부 인장)가 작용하는 슬래브 중앙 구역." },
    { term:"주근", ko:"main rebar", lec:9, aliases:["주근","주철근"], def:"휨모멘트에 저항하는 주된 철근. 1방향 슬래브에서는 단변 방향으로 배치." },
    { term:"온도철근", ko:"temperature bar / 부근", lec:9, aliases:["온도철근","부근","배력근"], def:"건조수축·온도변화 균열을 막고 응력을 분산시키는 철근(장변 방향). 주근 간격 유지." },
    { term:"피복두께", ko:"cover", lec:9, aliases:["피복두께","피복"], def:"철근 표면에서 콘크리트 외면까지의 거리. 얇으면 콘크리트 탈락→부식→강도저하, 두꺼우면 응력 저하. 슬래브 20mm·보 40mm 기준." },
    { term:"큰보", ko:"Girder", lec:9, aliases:["큰보","거더","Girder"], def:"기둥과 기둥을 연결하고 작은보·슬래브의 하중을 기둥으로 전달하는 보." },
    { term:"작은보", ko:"Beam", lec:9, aliases:["작은보"], def:"큰보와 큰보를 연결하는 보. 슬래브 하중을 분산해 보춤을 줄이는 역할." },
    { term:"보춤", ko:"beam depth (H)", lec:9, aliases:["보춤"], def:"보의 높이. 경간(span)의 1/12~1/16. 단면2차모멘트가 보춤의 세제곱에 비례하므로 휨에 가장 효과적." },
    { term:"보폭", ko:"beam width (W)", lec:9, aliases:["보폭"], def:"보의 폭. 보통 보춤의 1/2~2/3로 계획." },
    { term:"단면2차모멘트", ko:"moment of inertia", lec:9, aliases:["단면2차모멘트","단면 2차 모멘트"], def:"I = bh³/12. 보폭 b에 비례, 보춤 h의 세제곱에 비례. 휨강성·처짐을 좌우한다." },
    { term:"정착길이", ko:"development length", lec:9, aliases:["정착길이","정착"], def:"철근이 콘크리트에서 빠지지 않도록 묻히는 길이. 철근 지름·항복강도에 비례, 콘크리트 압축강도의 제곱근에 반비례." },
    { term:"이음", ko:"splice / 이음길이", lec:9, aliases:["이음길이","철근의 이음","겹침이음"], def:"두 철근을 잇는 것. 인장력이 작은 부위에서 잇는다. 이음길이는 정착길이의 약 1.3배." },
    { term:"스터럽", ko:"stirrup / 늑근", lec:9, aliases:["스터럽","늑근","Stirrup","전단철근"], def:"전단력(사인장균열)에 저항하는 보의 띠철근. 단부(보 순길이의 1/4)에 촘촘히 배근. 90°/135° 갈고리." },
    { term:"압축철근", ko:"compression rebar", lec:9, aliases:["압축철근"], def:"보·기둥에서 압축을 분담하는 상부 철근." },
    { term:"인장철근", ko:"tension rebar", lec:9, aliases:["인장철근"], def:"인장을 담당하는 하부 철근(처짐으로 하부가 늘어나는 곳)." },
    { term:"캔틸레버", ko:"cantilever", lec:9, aliases:["캔틸레버","캔틸래버"], def:"한쪽만 지지된 내민 부재. 상부가 인장이므로 주근을 상부에 배치." },
    { term:"취성파괴", ko:"brittle failure", lec:9, aliases:["취성파괴","연성파괴","과대철근"], def:"예고 없이 급격히 일어나는 파괴. 과대철근이면 콘크리트가 먼저 깨져 위험 → 적정 철근으로 연성파괴 유도." },
    { term:"이형철근", ko:"deformed bar", lec:9, aliases:["이형철근","HD"], def:"표면 마디로 콘크리트 부착력을 키운 철근(예: HD20). 원형철근보다 정착·부착에 유리." },

    // L10 기둥·벽·기초·커튼월
    { term:"기둥", ko:"column", lec:10, aliases:["기둥"], def:"축력·휨모멘트·전단력에 복합적으로 저항하는 수직 부재. 한 변 최소 200mm, 단면적 60,000mm² 이상(건축구조기준)." },
    { term:"띠철근", ko:"tie / hoop", lec:10, aliases:["띠철근","후프"], def:"기둥 주근을 감싸는 횡방향 철근. 좌굴 방지·횡변위 저항·콘크리트 구속·전단 저항. 단부 150mm·중앙 300mm 간격." },
    { term:"타이바", ko:"tie bar", lec:10, aliases:["타이바"], def:"주근의 좌굴을 막고 구속효과를 높이는 보조 띠철근(이형철근 10mm)." },
    { term:"좌굴", ko:"buckling", lec:10, aliases:["좌굴"], def:"압축 부재가 횡방향으로 휘면서 파괴되는 현상. 띠철근·가새로 방지." },
    { term:"전단벽", ko:"shear wall", lec:10, aliases:["전단벽"], def:"지진 등 수평하중에 저항하는 벽. 라멘구조에 더해 라멘+전단벽 시스템으로 횡강성을 확보." },
    { term:"내력벽", ko:"bearing wall", lec:10, aliases:["내력벽"], def:"하중을 받는 벽(두께 200mm, 수직철근 HD13@150 등). 철거 시 구조 검토 필수." },
    { term:"비내력벽", ko:"non-bearing wall", lec:10, aliases:["비내력벽"], def:"하중을 받지 않고 단열재·마감재를 지지하는 벽(커튼월·칸막이 등)." },
    { term:"수직철근", ko:"vertical rebar", lec:10, aliases:["수직철근"], def:"벽에서 압축·수직균열·전단에 저항하는 철근." },
    { term:"수평철근", ko:"horizontal rebar", lec:10, aliases:["수평철근"], def:"벽 외곽에 설치되어 압축에 의한 수평균열을 막고 전단에 저항(기둥 띠철근과 같은 개념)." },
    { term:"다우얼철근", ko:"dowel bar", lec:10, aliases:["다우얼철근","다우얼","Dawel"], def:"이어치기 부위에서 하나의 철근처럼 응력을 전달하기 위해 미리 노출시켜 이음길이를 확보한 철근." },
    { term:"독립기초", ko:"isolated footing", lec:10, aliases:["독립기초"], def:"기둥별 하중을 지반에 전달하는 기초. 라멘구조에 구조적으로 유리(힘의 흐름이 자연스럽고 물량 적음)." },
    { term:"지중보", ko:"tie beam", lec:10, aliases:["지중보"], def:"독립기초들을 연결해 부동침하를 막고 구조물의 전도를 방지하는 보." },
    { term:"온통기초", ko:"mat foundation", lec:10, aliases:["온통기초","매트기초"], def:"건물 바닥 전체가 하나의 기초가 되는 형식. 물량↑·공정 단순, 단열·방수 계획에 유리, 바닥난방 공간에 유리." },
    { term:"내민거리", ko:"cantilever projection", lec:10, aliases:["내민거리"], def:"기초가 외벽선보다 바깥으로 내민 거리. 기둥 하중 전달과 동결심도 확보에 유리." },
    { term:"동결심도", ko:"frost depth", lec:10, aliases:["동결심도"], def:"겨울에 지반이 어는 깊이. 기초를 그 아래에 두어 동상(凍上) 피해를 막는다." },
    { term:"부동침하", ko:"differential settlement", lec:10, aliases:["부동침하"], def:"부분마다 침하량이 달라 균열·기울어짐을 유발하는 현상. 지중보로 완화." },
    { term:"커튼월", ko:"curtain wall", lec:10, aliases:["커튼월"], def:"하중을 받지 않고 외피만 담당하는 비내력 외벽. 자중과 풍하중을 슬래브·보로 전달. 창호보다 큰 규모의 시스템." },
    { term:"멀리온", ko:"mullion", lec:10, aliases:["멀리온","멀리언"], def:"커튼월의 수직 부재. 유리를 지지하고 풍하중을 슬래브·보로 전달." },
    { term:"트랜섬", ko:"transom", lec:10, aliases:["트랜섬"], def:"커튼월의 수평 부재. 유리를 지지. 멀리온과 함께 입면 디자인을 결정." },
    { term:"스팬드럴", ko:"spandrel", lec:10, aliases:["스팬드럴"], def:"층과 층 사이 조망이 불가능한 부위(천장 속·구조·설비 공간). 유리나 패널로 마감." },
    { term:"파스너", ko:"fastener", lec:10, aliases:["파스너"], def:"건물과 커튼월을 연결하고 층간 변위를 흡수하는 부재." },
    { term:"스택조인트", ko:"stack joint", lec:10, aliases:["스택조인트","스택 조인트"], def:"멀리온과 멀리온을 연결하며 층간 변위를 흡수하는 조인트." },
    { term:"DPG", ko:"Dot Point Glazing", lec:10, aliases:["DPG","Dot Point Glazing"], def:"프레임 없이 점(point)으로 유리를 지지하는 커튼월 시스템(실란트로 마감). 투명성을 극대화." },
    { term:"BIPV", ko:"건물일체형 태양광", lec:10, aliases:["BIPV"], def:"Building Integrated PhotoVoltaics. 커튼월 등 외피에 태양광 모듈을 일체화한 친환경 외피." },

    // L11 콘크리트
    { term:"레미콘", ko:"ready-mix concrete", lec:11, aliases:["레미콘"], def:"공장에서 비벼 트럭으로 운반하는 굳지 않은 콘크리트(ready-mixed). 펌프카로 타설." },
    { term:"호칭강도", ko:"nominal strength", lec:11, aliases:["호칭강도"], def:"타설 후 28일 양생 시의 압축강도. 1MPa=10kgf/cm². 24MPa는 1cm²당 240kg을 견딘다는 의미." },
    { term:"슬럼프", ko:"slump", lec:11, aliases:["슬럼프"], def:"슬럼프콘으로 측정한 반죽질기. 원추형 콘크리트가 주저앉은 정도. 단위수량↑이면 슬럼프↑(재료분리 위험)." },
    { term:"슬럼프플로", ko:"slump flow", lec:11, aliases:["슬럼프플로"], def:"고유동 콘크리트가 옆으로 퍼진 직경. 고층에 펌프카로 압송하려면 반죽이 묽어야 해 이 값으로 평가." },
    { term:"굵은골재 최대치수", ko:"max aggregate size", lec:11, aliases:["굵은골재 최대치수","굵은골재의 최대치수","굵은골재"], def:"거푸집 양 측면 최소거리의 1/5, 슬래브 두께의 1/3, 철근 순간격의 3/4 이내. 클수록 품질관리에 유리." },
    { term:"워커빌리티", ko:"workability", lec:11, aliases:["워커빌리티"], def:"운반·타설·다지기·마감의 작업 용이성. 재료분리 없는 시공성. 굵은골재 최대치수와 슬럼프로 설정." },
    { term:"반죽질기", ko:"consistency", lec:11, aliases:["반죽질기"], def:"콘크리트의 묽기 정도. 점성이 있어 끈기가 있는 것이 좋다." },
    { term:"재료분리", ko:"segregation", lec:11, aliases:["재료분리"], def:"콘크리트가 균질성을 잃고 시멘트·물·골재로 분리되는 현상. 강도·내구성·수밀성 저하, 압송관 막힘, 곰보." },
    { term:"블리딩", ko:"bleeding", lec:11, aliases:["블리딩"], def:"무거운 재료가 침하하면서 배합수가 분리되어 표면으로 떠오르는 현상. 침하균열을 유발." },
    { term:"레이턴스", ko:"laitance", lec:11, aliases:["레이턴스"], def:"블리딩수에 녹아 있던 미세물질이 표면에 형성한 얇은 층. 강도·접착력 저하 요인이므로 이어치기 전 제거." },
    { term:"소성수축균열", ko:"plastic shrinkage crack", lec:11, aliases:["소성수축균열"], def:"고온건조한 외기에서 건조속도가 블리딩수 상승속도보다 빠를 때 표면에 생기는 균열. 습윤양생으로 방지." },
    { term:"크리프", ko:"creep", lec:11, aliases:["크리프"], def:"지속하중을 받는 콘크리트의 변형이 시간이 지나며 서서히 증가하는 현상." },
    { term:"중성화", ko:"carbonation", lec:11, aliases:["중성화"], def:"이산화탄소로 콘크리트가 알칼리성을 잃어 내부 철근이 녹스는(부식) 내구성 저하 현상." },
    { term:"동결융해", ko:"freeze-thaw", lec:11, aliases:["동결융해"], def:"수분이 얼었다 녹기를 반복하며 팽창으로 균열을 일으키는 현상. 공기연행제(미세 기포)로 저항성↑." },
    { term:"측압", ko:"lateral pressure", lec:11, aliases:["측압"], def:"굳지 않은 액체상태 콘크리트가 거푸집 측면을 미는 압력. 타설 높이가 높을수록·유동화일수록 커진다." },
    { term:"이어치기", ko:"construction joint", lec:11, aliases:["이어치기"], def:"콘크리트를 층별로 나눠 타설하는 것. 하중분산·품질관리·측압 저감·넘침 방지를 위해 필요." },
    { term:"동바리", ko:"shoring", lec:11, aliases:["동바리","시스템동바리","파이프서포트"], def:"거푸집과 슬래브를 받치는 가설 지지대(시스템동바리/파이프서포트+장선+멍에). 보 하단은 14~21일 유지." },
    { term:"양생", ko:"curing", lec:11, aliases:["양생"], def:"콘크리트가 굳는 동안 온·습도를 관리해 강도를 확보하는 것. 층당 작업 약 20일, 전체 약 4주." },
    { term:"노출콘크리트", ko:"exposed concrete", lec:11, aliases:["노출콘크리트"], def:"별도 마감 없이 콘크리트면을 그대로 노출. 긴결재 간격·합판 크기가 설계 요소, 수축·균열유도줄눈 계획 필요." },
    { term:"수축줄눈", ko:"control joint", lec:11, aliases:["수축줄눈","균열유도줄눈","control joint"], def:"균열을 미리 정해진 위치로 유도해 분산시키는 줄눈. 노출콘크리트 이어치기 부위에 설치." },

    // L12 철골구조
    { term:"철골구조", ko:"steel structure", lec:12, aliases:["철골구조","철골조","철골 라멘구조"], def:"강재를 볼트·용접으로 '조립'해 만드는 구조. 공기 단축·장스팬·해체 용이. 모멘트/핀접합을 설계자가 설정 가능." },
    { term:"H형강", ko:"H-beam", lec:12, aliases:["H형강","H빔","H-beam"], def:"플랜지(상·하)와 웨브(중앙)로 구성된 대표적 강재 단면. 휨에 효율적." },
    { term:"고장력볼트", ko:"HTB", lec:12, aliases:["고장력볼트","HTB","High Tension Bolt"], def:"마찰접합용 고강도 볼트. 조여서 생긴 마찰력으로 응력을 전달. 표기 예: M20(F10T)." },
    { term:"F10T", ko:"볼트 등급", lec:12, aliases:["F10T","10T"], def:"F=마찰그립(Friction), 10T=인장강도 1000N/mm². 공칭인장강도는 인장강도의 75%. M20: 1000×0.75×314≈235kN(=23.5톤/개)." },
    { term:"플랜지", ko:"flange", lec:12, aliases:["플랜지","상부플랜지","하부플랜지"], def:"H형강의 상·하 수평판. 상부=압축, 하부=인장을 담당." },
    { term:"웨브", ko:"web", lec:12, aliases:["웨브"], def:"H형강 중앙의 수직판. 전단력을 담당." },
    { term:"데크플레이트", ko:"deck plate", lec:12, aliases:["데크플레이트"], def:"철골 슬래브용 절곡 강판. 1방향 슬래브로 거동. 거푸집용(양생 후 탈거)/합성형(철판이 인장 담당)." },
    { term:"시어커넥터", ko:"shear connector", lec:12, aliases:["시어커넥터","Shear Connector","스터드"], def:"데크플레이트·콘크리트가 철골보에서 분리되지 않게 일체화하는 스터드 부재." },
    { term:"스티프너", ko:"stiffener", lec:12, aliases:["스티프너","Stiffener"], def:"H형강 웨브의 전단보강·국부좌굴 방지를 위해 덧대는 보강판." },
    { term:"스캘럽", ko:"scallop", lec:12, aliases:["스캘럽","Scallop"], def:"용접을 원활히 하고 용접 열응력 집중을 막기 위해 부재 모서리를 부채꼴로 따낸 것." },
    { term:"가새", ko:"brace", lec:12, aliases:["가새","수직가새","수평가새"], def:"수평하중에 저항하는 사재(斜材). 수직가새=전단벽 대체, 수평가새=슬래브 없는 곳의 강성·철골보 횡좌굴 방지." },
    { term:"주각부", ko:"column base", lec:12, aliases:["주각부","주각"], def:"철골 기둥과 기초의 접합부. 규모가 크면 모멘트접합, 작으면 핀접합. 베이스플레이트+앵커볼트+무수축모르타르." },
    { term:"베이스플레이트", ko:"base plate", lec:12, aliases:["베이스플레이트"], def:"기둥 하부에서 집중하중을 기초로 분산시키는 강판." },
    { term:"앵커볼트", ko:"anchor bolt", lec:12, aliases:["앵커볼트"], def:"기초 콘크리트에 매입해 철골 주각을 정착시키는 볼트." },
    { term:"무수축모르타르", ko:"non-shrink grout", lec:12, aliases:["무수축모르타르"], def:"베이스플레이트와 기초 사이를 메우는, 굳을 때 수축하지 않는 모르타르." },
    { term:"내화피복", ko:"fireproofing", lec:12, aliases:["내화피복"], def:"화재 시 강재 온도상승을 늦춰 내화성능을 확보하는 피복(도장공법=내화페인트, 뿜칠, 성형판 등)." },
    { term:"샌드위치판넬", ko:"sandwich panel", lec:12, aliases:["샌드위치판넬","단열복합판넬","복합판넬"], def:"금속판 사이에 단열재(EPS 일반/우레탄폼 준불연/그라스울 내화)를 넣은 복합 외벽·지붕판." },
    { term:"스트링거", ko:"stringer", lec:12, aliases:["스트링거","Stringer"], def:"계단의 디딤판·챌판을 지지하는 경사 구조체(C형강·평철 등)." },

    // L13 인테리어·공사비·공정
    { term:"석고보드", ko:"gypsum board", lec:13, aliases:["석고보드"], def:"평활한 바탕면(마감 바탕)을 만드는 보드. 내수·방화·차음 등 용도별 종류. 1~2겹 부착." },
    { term:"각재", ko:"furring / 다루끼", lec:13, aliases:["각재","다루끼","한치각"], def:"바탕 하지·틀 작업용 목재(한치각 27×27mm). 바탕면이 고르지 않거나 단열이 필요할 때 틀을 짠다." },
    { term:"MDF", ko:"중밀도섬유판", lec:13, aliases:["MDF"], def:"Medium Density Fiberboard. 평활한 '면'을 만들 때 주로 사용." },
    { term:"PB", ko:"파티클보드", lec:13, aliases:["PB","파티클보드","PARTICLE BOARD"], def:"Particle Board. 가구의 몸통(안통)에 주로 사용." },
    { term:"합판", ko:"plywood", lec:13, aliases:["합판"], def:"얇은 단판을 직교로 붙인 판. 힘을 받는 면(선반·에어컨 고정 등)에 사용." },
    { term:"곡면합판", ko:"bending plywood", lec:13, aliases:["곡면합판"], def:"곡선면을 만드는 합판(오징어합판·요꼬합판)." },
    { term:"몰딩", ko:"molding", lec:13, aliases:["몰딩","천장몰딩"], def:"서로 다른 마감재가 만나는 부위를 잇거나 분리하는 부재. 시공오차·균열을 가려주고 재료분리 역할. 천장몰딩·걸레받이 등." },
    { term:"걸레받이", ko:"baseboard", lec:13, aliases:["걸레받이"], def:"바닥과 벽이 만나는 하부 마감. 걸레질로 벽면이 상하는 것을 방지." },
    { term:"도기질타일", ko:"ceramic tile", lec:13, aliases:["도기질타일","도기질"], def:"700도 내외 저온에서 유약을 발라 구운 타일. 강도 낮고 흡수율 높아 주로 벽용(시멘트모르타르 시공)." },
    { term:"자기질타일", ko:"porcelain tile", lec:13, aliases:["자기질타일","자기질"], def:"1200도 이상 고온에서 구운 타일. 흡수율 거의 없고 강도 높음. 대형·슬림, 바닥·벽용(본드 접착)." },
    { term:"줄눈", ko:"grout joint", lec:13, aliases:["줄눈"], def:"타일과 타일 사이를 줄눈용 시멘트로 메우는 것." },
    { term:"떠붙이기", ko:"back-buttering", lec:13, aliases:["떠붙이기"], def:"타일 뒤에 모르타르를 떠 붙이는 전통 시공. 난이도가 높아 미장 후 본드 시공으로 대체하기도." },
    { term:"도장", ko:"painting", lec:13, aliases:["도장"], def:"페인트 마감. 수성(물에 녹음·실내·석고보드·친환경) vs 유성(신너로 녹음·외부·금속). 퍼티→도장." },
    { term:"퍼티", ko:"putty", lec:13, aliases:["퍼티","줄퍼티","올퍼티"], def:"도장 전 바탕면을 메워 평활하게 만드는 작업/재료. 줄퍼티(이음부)·올퍼티(전면)." },
    { term:"도배", ko:"papering", lec:13, aliases:["도배","도배지","벽지"], def:"벽지 마감. 합지 vs 실크(코팅, 오염에 강함). 띄움시공으로 바탕 평활도 부담을 줄여 비용 절감." },
    { term:"인테리어 필름", ko:"interior film", lec:13, aliases:["인테리어 필름","필름"], def:"표면에 붙이는 시트. 문짝·문틀·몰딩은 공장제작, 필요 부위는 현장시공(프라이머→재단→붙이기)." },
    { term:"장판", ko:"PVC sheet flooring", lec:13, aliases:["장판"], def:"PVC 계열 바닥재. 두꺼우면 소음 흡수에 유리하나 부분 보수가 어렵다." },
    { term:"PVC타일", ko:"데코타일", lec:13, aliases:["PVC타일","데코타일"], def:"본드를 도포하고 한 장씩 붙이는 바닥재. 물에 강하고 유지보수에 유리." },
    { term:"합판마루", ko:"engineered flooring", lec:13, aliases:["합판마루"], def:"심재가 합판, 마감면이 원목/시트인 마루. 접착제로 시공. 물·찍힘에 약하고 보수 어려움." },
    { term:"내역서", ko:"BOQ", lec:13, aliases:["내역서"], def:"공사에 드는 재료비+노무비+경비를 품명·규격·수량별로 집계한 문서." },
    { term:"재료비", ko:"material cost", lec:13, aliases:["재료비"], def:"건축 자재를 구입하는 비용." },
    { term:"노무비", ko:"labor cost", lec:13, aliases:["노무비"], def:"인건비. 직접노무비 + 간접노무비(보조작업·감독 등, 직접노무비의 약 8%)." },
    { term:"경비", ko:"expense", lec:13, aliases:["경비"], def:"재료비·노무비 외에 시공에 필요한 비용(운송비·기계장비 등)." },
    { term:"일위대가", ko:"unit cost analysis", lec:13, aliases:["일위대가"], def:"단위 작업 하나에 드는 재료비+노무비+경비의 합계(단가)." },
    { term:"표준품셈", ko:"standard estimating", lec:13, aliases:["표준품셈"], def:"단위 작업에 필요한 노동력(품·수량)만 산정한 국가 표준. 국토교통부·한국건설기술연구원이 매년 발표." },
    { term:"공사원가계산서", ko:"cost statement", lec:13, aliases:["공사원가계산서","공사원가"], def:"순공사원가(재료비+노무비+경비) + 일반관리비 + 이윤 = 총원가, +부가세 → 도급금액으로 산출하는 표." },
    { term:"일반관리비", ko:"overhead", lec:13, aliases:["일반관리비"], def:"기업 유지·관리 활동에서 발생하는 비용(임원·직원 급여 등). 보통 (재+노+경)×약 5%." },
    { term:"이윤", ko:"profit", lec:13, aliases:["이윤"], def:"영업이익. 추후 하자보수 등에 대비. 보통 (노+경+일반관리비)×약 9.5%." },
    { term:"바차트", ko:"bar chart", lec:13, aliases:["바차트","BAR CHART","막대공정표"], def:"공정을 막대로 그린 공정표. 제작이 쉽고 직관적이나, 선행관계가 드러나지 않고 정량 분석이 불가능." },
    { term:"네트워크공정표", ko:"network schedule", lec:13, aliases:["네트워크공정표","네트워크 공정표"], def:"작업의 선후관계를 결합점·화살표로 표현한 공정표(CPM). 지연 영향 분석·CP 산출이 가능." },
    { term:"주공정선", ko:"Critical Path", lec:13, aliases:["주공정선","Critical Path","CP","임계경로"], def:"총 공기를 결정하는 가장 긴 경로. 이 경로의 작업은 여유(float)가 0이라 지연되면 전체 공기가 지연된다." },
    { term:"EST", ko:"가장 빠른 개시", lec:13, aliases:["EST","EARLIEST START TIME"], def:"Earliest Start Time. 선행작업을 모두 마치고 그 작업을 시작할 수 있는 가장 빠른 시기." },
    { term:"LST", ko:"가장 늦은 개시", lec:13, aliases:["LST","LATEST START TIME"], def:"Latest Start Time. 전체 공기를 늘리지 않고 작업을 시작할 수 있는 가장 늦은 시기(= 총공기 − 그 작업 이후 경로)." },
    { term:"더미", ko:"dummy", lec:13, aliases:["더미","dummy"], def:"ADM에서 소요시간 없이 작업의 선후관계만 나타내는 가상 작업(점선 화살표)." },
    { term:"ADM", ko:"Arrow Diagramming Method", lec:13, aliases:["ADM","Arrow Diagramming Method"], def:"화살표로 작업을, 결합점으로 사건을 표현하는 네트워크 기법. 6가지 작도 규칙(결합점 사이 1작업, 거꾸로 금지, 더미 등)." },

    // L15 리모델링
    { term:"리모델링", ko:"remodeling", lec:15, aliases:["리모델링"], def:"건축물 노후화를 억제하거나 기능 향상 등을 위해 대수선하거나 일부를 증축·개축하는 행위(건축법 제2조 정의 10)." },
    { term:"대수선", ko:"major repair", lec:15, aliases:["대수선"], def:"기둥·보·내력벽·주계단 등의 구조나 외부 형태를 수선·변경·증설하는 것(건축법 제2조 정의 9)." },
    { term:"증축", ko:"extension", lec:15, aliases:["증축"], def:"기존 건축물이 있는 대지에서 건축면적·연면적·층수·높이를 늘리는 것(건축법 시행령 제2조)." },
    { term:"개축", ko:"reconstruction", lec:15, aliases:["개축"], def:"기존 건축물의 전부/일부를 해체하고 그 대지에 종전과 같은 규모로 다시 축조하는 것(시행령 제2조)." },
    { term:"수직증축", ko:"vertical extension", lec:15, aliases:["수직증축"], def:"하중이 상대적으로 적은 철골조 등으로 건물 위로 층을 더하는 증축. 최상부 지붕·기둥·보 보강이 흔히 필요." },
    { term:"전이층", ko:"transfer floor", lec:15, aliases:["전이층"], def:"구조 형식이 바뀌는 층(예: 상부 벽식 주거 + 하부 라멘 필로티/상가). 증축·리모델링 시 구조 해석의 핵심." },
    { term:"조적조", ko:"masonry", lec:15, aliases:["조적조","조적벽","벽돌"], def:"벽돌을 쌓아 만든 구조. 내진 강화 전 소규모 건물에 사용. 리모델링 시 철골 보강·테두리보·온통기초 보강." },
    { term:"테두리보", ko:"wall girder", lec:15, aliases:["테두리보","WALL GIRDER"], def:"조적벽이 뒤틀리지 않게 잡아주는 보. 슬래브와 함께 타설해 벽체 상부를 일체화." },
    { term:"해체계획서", ko:"demolition plan", lec:15, aliases:["해체계획서","해체"], def:"장비의 층간 이동과 철거 순서를 담은 계획서. 안전사고 방지 핵심. 벽체는 압쇄, 슬래브는 커팅으로 철거." },
    { term:"탄소섬유보강", ko:"carbon fiber reinforcement", lec:15, aliases:["탄소섬유보강","탄소섬유","철판보강"], def:"부재에 철판이나 탄소섬유를 붙여 허용하중을 키우는 보강 공법." },
    { term:"CM", ko:"Construction Management", lec:15, aliases:["CM","건설사업관리"], def:"사업적 관점의 시공관리. 비용 예측·수익성 검토·실행. 시공을 알면 더 나은 건축가/전문가가 된다는 관점." },

    // 약어/공통
    { term:"RC", ko:"철근콘크리트", lec:9, aliases:["RC","철근콘크리트"], def:"Reinforced Concrete. 압축은 콘크리트와 상부철근이, 인장은 하부철근이 담당하도록 결합한 구조." },
    { term:"MPa", ko:"메가파스칼", lec:11, aliases:["MPa"], def:"압축강도 단위. 1MPa = 10kgf/cm². 24MPa는 1cm²당 240kg을 견딘다." },
    { term:"EPS", ko:"발포폴리스티렌", lec:12, aliases:["EPS"], def:"Expanded PolyStyrene. 샌드위치판넬에 흔히 쓰는 일반 단열재(스티로폼 계열)." },

    // 보강 추가 용어
    { term:"표피철근", ko:"skin reinforcement", lec:9, aliases:["표피철근"], def:"보 단면 높이가 900mm를 넘을 때 옆면(웨브)의 건조수축·휨 균열을 막기 위해 양 측면에 추가하는 철근." },
    { term:"부담면적", ko:"tributary area", lec:10, aliases:["부담면적"], def:"한 기둥(또는 보)이 책임지는 바닥 면적. 인접 경간의 절반씩을 더한 넓이로, 클수록 큰 하중을 받는다. 중앙>변>모서리 기둥." },
    { term:"열교", ko:"thermal bridge", lec:10, aliases:["열교"], def:"단열이 끊겨 열이 집중적으로 빠져나가는 부위. 커튼월의 금속 멀리온·트랜섬이 대표적이며 단열바·복층유리로 끊는다." },
    { term:"층간방화재", ko:"fire stop", lec:10, aliases:["층간방화재"], def:"커튼월과 슬래브 사이 틈으로 화염·연기가 위층으로 번지는 것을 막기 위해 층 경계에 채우는 커튼월 구성요소." },
    { term:"경량콘크리트", ko:"기포콘크리트", lec:11, aliases:["경량콘크리트","기포콘크리트","경량(기포)콘크리트"], def:"미세한 공기방울을 넣어 가볍고 단열성이 약간 있는 콘크리트. 주택 온돌(바닥난방)용 바닥에 사용." },
    { term:"방통", ko:"방바닥 통미장", lec:11, aliases:["방통"], def:"방바닥 전체를 미장한다는 뜻. 온돌 바닥에 경량(기포)콘크리트를 까는 작업을 가리킨다." },
    { term:"공기연행제", ko:"AE agent", lec:11, aliases:["공기연행제","공기연행(AE)제"], def:"미세한 독립 기포를 콘크리트에 고르게 넣는 혼화제. 동결융해 저항성·워커빌리티를 높이고 단위수량을 줄인다. 과하면 강도 저하." },
    { term:"좌굴방지보", ko:"buckling restraint beam", lec:12, aliases:["좌굴방지보"], def:"길이가 긴 철골보의 횡좌굴을 막기 위해 중간에 거는 보." },
  ];
  GLOSSARY.forEach(function (g, i) { g.id = "g" + i; });
  window.OS_GLOSSARY = GLOSSARY;

  const LS_DONE = "arch-study-done";
  const LS_THEME = "arch-study-theme";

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
    let html = '<div class="nav-backdrop" data-nav-close></div>';
    html += '<input class="nav-search" id="nav-search" type="search" placeholder="강의 검색…  ( / )" aria-label="강의 검색">';
    html += '<a class="nav-item" href="' + prefix + 'index.html"><span class="num">🏠</span><span>홈 · 전체 보기</span></a>';
    html += '<a class="nav-item' + (current === "map" ? " active" : "") + '" href="' + prefix + 'map.html"><span class="num">🗺️</span><span>전체 구조 한눈에</span></a>';
    html += '<a class="nav-item' + (current === "glossary" ? " active" : "") + '" href="' + prefix + 'glossary.html"><span class="num">📖</span><span>용어 사전</span></a>';
    html += '<a class="nav-item' + (current === "formulas" ? " active" : "") + '" href="' + prefix + 'formulas.html"><span class="num">🧮</span><span>수식 사전</span></a>';
    html += '<a class="nav-item' + (current === "examples" ? " active" : "") + '" href="' + prefix + 'examples.html"><span class="num">📐</span><span>계산 예제 · 계산기</span></a>';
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
  // Each .quiz contains its own .opt buttons and a single .explain. Scope everything
  // to the clicked option's own quiz so the correct explanation is revealed.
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

  // all-caps token (acronym): match case-SENSITIVELY so "AS"/"PC"/"PT" don't hit words "as"/"pc"/"pt"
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
    var SKIP = "pre,code,svg,a,button,kbd,summary,h1,h2,h3,h4,.sim,.fib,.term,.blank,.gloss,script,style,.lec-hero,.chip,.qn,.stat,.gp-link,#glossary-list";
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
        if (mm.s < lastEnd) return; // skip overlapping match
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
    "09-rc-rahmen": "벽식 vs 라멘구조, 1·2방향 슬래브와 하중분담(변장비), 주열대/중간대 배근, 피복두께, 큰보·작은보, 단면2차모멘트, 정착·이음·스터럽.",
    "10-columns-walls": "기둥(주근·띠철근·좌굴), 전단벽과 내력·비내력벽, 독립·온통기초와 지중보, 그리고 커튼월(멀리온·트랜섬·스팬드럴).",
    "11-concrete": "콘크리트 물성 — 레미콘·호칭강도·슬럼프·워커빌리티, 재료분리/블리딩/레이턴스, 측압·이어치기·동바리·양생, 노출콘크리트.",
    "12-steel": "철골조 — RC와 비교, H형강·고장력볼트(F10T), 데크플레이트·시어커넥터, 스티프너·스캘럽, 가새·주각부·계단·샌드위치판넬·내화피복.",
    "13-interior-cost": "인테리어 마감(목공·타일·도장·도배·필름·바닥재) + 공사비(내역서·일위대가·표준품셈·원가계산) + 공정관리(바차트·네트워크·CP).",
    "15-remodeling": "리모델링·대수선·증축·개축의 법적 정의, 구조별(라멘·전이층·조적조) 보강, 해체계획서(압쇄/커팅)와 CM.",
  };
  LECTURES.forEach(function (l) { l.desc = DESC[l.slug] || ""; });

  // ---- boot ----
  function boot() {
    initTheme();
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
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
