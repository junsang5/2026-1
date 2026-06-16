export const meta = {
  name: 'build-os-lectures-missing',
  description: 'Build remaining OS lecture pages 8–10 from PDFs (build → review → fix)',
  phases: [
    { title: 'Build',  detail: 'one agent per lecture: read full PDF, write HTML page' },
    { title: 'Review', detail: 'fresh agent re-reads PDF + page, finds gaps/errors' },
    { title: 'Fix',    detail: 'patch pages that have high/medium findings' },
  ],
};

const ROOT = '/Users/ohjunsang/Desktop/os_test';
const SITE = ROOT + '/study-site';
const EXEMPLAR = SITE + '/lectures/11-tlb.html';

const LECTURES = [
  { num:8, slug:'08-segmentation', file:'08-segmentation.html', pages:21,
    en:'Segmentation', ko:'세그먼테이션', grp:'Virtualization · Memory',
    pdf:'08_Segmentation.pdf',
    sim:'세그먼트 주소 변환 시뮬레이터: 가상 주소의 상위 비트로 세그먼트(code/heap/stack) 선택 + offset → 세그먼트별 base/bound로 물리 주소 계산, 스택의 음수 방향 증가와 경계 위반(segfault) 처리 시각화.' },
  { num:9, slug:'09-free-space', file:'09-free-space.html', pages:30,
    en:'Free-Space Management', ko:'빈 공간 관리', grp:'Virtualization · Memory',
    pdf:'09_Free Space Management.pdf',
    sim:'free-list 할당기 시뮬레이터: malloc(size)/free 버튼으로 메모리 블록의 splitting과 coalescing을 보여주고, best-fit/worst-fit/first-fit이 각각 어떤 빈 블록을 고르는지 비교 시각화.' },
  { num:10, slug:'10-paging-intro', file:'10-paging-intro.html', pages:23,
    en:'Paging: Introduction', ko:'페이징 입문', grp:'Virtualization · Memory',
    pdf:'10_Paging-Introduction.pdf',
    sim:'페이징 주소 변환 시뮬레이터: 가상 주소를 VPN+offset으로 비트 분해 → 페이지 테이블에서 PFN 조회 → 물리 주소(PFN+offset) 구성. 페이지 테이블 크기 계산기도 함께(주소공간/페이지크기/PTE크기 입력).' },
];

const CONTRACT = `
당신은 한국 대학생을 위한 운영체제(OSTEP 기반, 영강) 시험공부용 인터랙티브 웹페이지를 제작합니다.
독자는 한국인 학생이며 시험은 영어 강의 기준입니다. 따라서:
- 설명은 한국어로 깊이 있게 쓰되, 핵심 용어는 영어를 반드시 병기(<span class="term">Segmentation</span> 처럼, 또는 "외부 단편화(external fragmentation)" 형태).
- 모든 슬라이드의 개념/숫자/예제/다이어그램을 빠짐없이 충실히 반영. 슬라이드를 건너뛰지 말 것. 관련 슬라이드는 하나의 섹션으로 자연스럽게 묶되 내용 손실 금지.
- 단순 요약이 아니라 "학생이 이걸로 시험 준비를 완벽히 할 수 있게" 충분히 풍부하게. 보통 6~12개의 h2 섹션.

【작업 순서 — 반드시 이 순서대로】
1) 표준 예시 페이지를 Read 하라: ${EXEMPLAR}
   → HTML head/body 골격, 컴포넌트 사용법, 한국어+영어 톤, 깊이를 그대로 따른다.
2) 필요하면 ${SITE}/assets/style.css 를 Read 해 사용 가능한 클래스를 확인하라.
3) 담당 PDF 전체를 Read 하라(20페이지 제한이 있으니 1-20, 21-40 … 으로 나눠 끝까지). 슬라이드 이미지가 그대로 보이므로 다이어그램/표/코드/숫자를 정확히 옮길 수 있다.
4) 담당 강의 HTML 파일 하나만 Write 하라(아래 경로). 다른 파일(style.css, app.js, index.html, 다른 강의)은 절대 수정 금지.

【HTML 골격 — 그대로 복사하고 표시된 부분만 교체】
- 최상단: <!DOCTYPE html><html lang="ko" data-theme="light"> … head 안에 <link rel="stylesheet" href="../assets/style.css"> 와 예시의 테마 인라인 스크립트를 동일하게.
- <title>은 "{num}. {영문제목} | 운영체제".
- <body data-lecture="{slug}">  ← 슬러그 정확히.
- topbar: 예시와 동일. 단 PDF 링크 href는 "../../{정확한 PDF 파일명}" (target="_blank").
- 본문 골격: #progress-bar, header.topbar, .layout > nav.sidebar#sidebar(비워둠) + .content > main.main + aside.toc#toc(비워둠).
- 페이지 끝: <div class="complete-row"><input type="checkbox" id="mark-complete"><label for="mark-complete">이 강의 다 봤어요 (진행률에 반영)</label></div> 그리고 <nav class="lec-footer" id="lec-footer"></nav>.
- 맨 끝에 <script src="../assets/app.js"></script>. 그 뒤 필요시 본인 페이지 전용 <script>(IIFE) 추가.
- ⚠️ 사이드바 목록/목차(TOC)/이전다음 푸터는 app.js가 자동 생성한다. #sidebar, #toc, #lec-footer 는 반드시 "빈 채로" 두고 직접 채우지 말 것.

【필수 콘텐츠 요소】
- lec-hero (kicker/h1 영문제목/.ko 한글부제/.meta chip 3~4개)
- .tldr (한 줄 요약) + ul.objectives (학습목표 4~5개)
- 본문 h2 섹션들. h2에는 <span class="en">English Title</span> 병기. 하위는 h3.
- 최소 1개의 inline SVG 다이어그램(figure.diagram > svg + figcaption). 색은 반드시 테마 안전: 클래스 dg-box/dg-accent/dg-text/dg-line 또는 fill/stroke="var(--ku)" 등 CSS 변수 사용. 절대 흰 배경 고정색 쓰지 말 것(다크모드에서 깨짐).
- 최소 1개의 숫자 워크드 예제(계산 과정 포함).
- 최소 1개의 "진짜 도움이 되는" 인터랙티브 컴포넌트. 권장 아이디어: {SIM_HINT}. 직접 <script>로 구현(IIFE, 테마색은 CSS 변수 사용). 정확성이 가장 중요 — 논리가 틀릴 것 같으면 차라리 .tabs/.accordion/단계별 .reveal 같은 정적 인터랙션으로 대체.
- 적절한 callout 사용: tip(핵심) / warn(함정·주의) / note(보충) / exam(시험 포인트). 특히 📝 exam 콜아웃으로 시험에 나올 포인트를 1~3개 명시.
- 코드가 있으면 <pre class="code"> 와 <span class="ln/cmt/kw/fn/num/str"> 사용, < > 는 &lt; &gt; 로 escape.
- 표는 .tbl-wrap > table.tbl. 비교/정리에 적극 사용.
- "핵심 정리 <span class='en'>Summary</span>" h2 섹션 + 요약 table.
- 자가진단 퀴즈: <div class="quiz" data-answer> 안에 .q(질문, 앞에 <span class="qn">번호</span>) + 여러 <button class="opt">(정답에 data-correct="1") + <div class="explain"><span class="h">해설</span> …</div>. 객관식 4문제 이상 + 서술형 연습 <details class="reveal"> 1개 이상.

【품질 기준】 예시(11강)와 같거나 그 이상의 깊이/완성도. 모든 색/스타일은 제공된 클래스·CSS변수만 사용(인라인 하드코딩 색 금지, 다크모드 호환 필수). 한국어 자연스럽게.
`;

function buildPrompt(lec) {
  const path = SITE + '/lectures/' + lec.file;
  return CONTRACT.replace('{SIM_HINT}', lec.sim)
    + `

────────────────────────
【당신의 담당 강의】
- 강의 번호: ${lec.num}
- 영문 제목(hero h1): ${lec.en}
- 한글 부제(.ko): ${lec.ko}
- 그룹(kicker): ${lec.grp}
- data-lecture(slug): ${lec.slug}
- PDF 경로(Read 대상): ${ROOT}/${lec.pdf}  (총 ${lec.pages}페이지 — 끝까지 모두 읽을 것)
- topbar PDF 링크 href: ../../${lec.pdf}
- 작성할 파일(Write 경로, 절대경로): ${path}

지금 작업을 수행하고, 파일을 Write 한 뒤 결과를 구조화해 보고하라.`;
}

function reviewPrompt(lec) {
  const path = SITE + '/lectures/' + lec.file;
  return `당신은 운영체제 학습 사이트의 깐깐한 검수자다. 아래 강의 페이지가 (1) 원본 슬라이드를 충실히 반영했는지, (2) 사실 오류가 없는지, (3) HTML/JS가 깨지지 않는지, (4) 디자인 계약을 지켰는지 점검한다.

【점검 절차】
1) 표준 예시 ${EXEMPLAR} 를 Read.
2) 원본 PDF ${ROOT}/${lec.pdf} 전체(${lec.pages}p)를 Read(20p씩 나눠 끝까지).
3) 생성된 페이지 ${path} 를 Read.

【반드시 확인할 것】
- 내용 충실성: 빠진 슬라이드/개념/중요한 숫자·예제가 있는가? 사실/계산 오류는 없는가?
- 구조 계약: <body data-lecture="${lec.slug}">, 빈 #sidebar/#toc/#lec-footer, #mark-complete, ../assets/style.css 와 ../assets/app.js 링크, topbar PDF href=../../${lec.pdf}.
- 컴포넌트: lec-hero, tldr, objectives, SVG 다이어그램, 워크드 예제, 인터랙티브 컴포넌트, exam 콜아웃, 요약표, 퀴즈(객관식4+서술형1).
- 테마 안전성: 다크모드를 깨뜨리는 하드코딩 색이 있는가?
- JS 오류 위험 / 퀴즈 정답(data-correct) 위치·해설 정확성.

각 문제를 severity(high/med/low)와 suggested_fix로 보고. 파일 수정 금지(검수만). 큰 문제 없으면 pass=true.`;
}

function fixPrompt(lec, findings) {
  const path = SITE + '/lectures/' + lec.file;
  return `운영체제 학습 페이지 ${path} 의 검수 문제를 모두 고쳐 파일을 다시 Write 하라.

【수정할 문제】
${findings.map((f,i)=>`${i+1}. [${f.severity}] (${f.area||'-'}) ${f.issue}\n   → ${f.suggested_fix||''}`).join('\n')}

【절차】 1) ${path} Read. 2) 필요시 ${ROOT}/${lec.pdf} 해당 슬라이드 + ${EXEMPLAR} Read. 3) 디자인 계약(빈 #sidebar/#toc/#lec-footer, data-lecture="${lec.slug}", 테마 안전 색상, app.js/style.css 링크) 유지하며 high/med 모두 해결. 4) 같은 경로에 Write(덮어쓰기). 다른 파일 금지. 무엇을 고쳤는지 보고.`;
}

const BUILD_SCHEMA = { type:'object', additionalProperties:false, required:['ok','sections','components','simulator','concerns'],
  properties:{ ok:{type:'boolean'}, sections:{type:'integer'}, components:{type:'array',items:{type:'string'}}, simulator:{type:'string'}, concerns:{type:'array',items:{type:'string'}} } };
const REVIEW_SCHEMA = { type:'object', additionalProperties:false, required:['pass','slidesCovered','findings'],
  properties:{ pass:{type:'boolean'}, slidesCovered:{type:'string'},
    findings:{type:'array', items:{ type:'object', additionalProperties:false, required:['severity','area','issue','suggested_fix'],
      properties:{ severity:{type:'string',enum:['high','med','low']}, area:{type:'string'}, issue:{type:'string'}, suggested_fix:{type:'string'} } }} } };
const FIX_SCHEMA = { type:'object', additionalProperties:false, required:['fixed','addressed','notes'],
  properties:{ fixed:{type:'boolean'}, addressed:{type:'array',items:{type:'string'}}, notes:{type:'string'} } };

log('Building ' + LECTURES.length + ' remaining lecture pages (8–10)');

const results = await pipeline(
  LECTURES,
  (lec) => agent(buildPrompt(lec), { label:'build:L'+lec.num, phase:'Build', schema: BUILD_SCHEMA }).then(r => ({ lec, build: r })),
  (prev) => agent(reviewPrompt(prev.lec), { label:'review:L'+prev.lec.num, phase:'Review', schema: REVIEW_SCHEMA }).then(r => ({ ...prev, review: r })),
  (prev) => {
    const r = prev.review;
    const sev = (r && r.findings || []).filter(f => f.severity === 'high' || f.severity === 'med');
    if (!r || sev.length === 0) return { ...prev, fix: { fixed:false, addressed:[], notes:'no high/med findings' } };
    return agent(fixPrompt(prev.lec, sev), { label:'fix:L'+prev.lec.num, phase:'Fix', schema: FIX_SCHEMA }).then(f => ({ ...prev, fix: f }));
  }
);

const summary = results.filter(Boolean).map(x => ({
  num:x.lec.num, file:x.lec.file, builtOk:x.build&&x.build.ok, sections:x.build&&x.build.sections,
  simulator:x.build&&x.build.simulator, reviewPass:x.review&&x.review.pass,
  slidesCovered:x.review&&x.review.slidesCovered, fixed:x.fix&&x.fix.fixed,
}));
log('Done. ' + summary.filter(s=>s.builtOk).length + '/' + LECTURES.length + ' built.');
return { summary };
