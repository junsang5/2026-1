export const meta = {
  name: 'build-os-lectures',
  description: 'Build interactive study pages for OS lectures 12–21 from PDFs (build → review → fix)',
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
  { num:12, slug:'12-paging-smaller-tables', file:'12-paging-smaller-tables.html', pages:26,
    en:'Paging: Smaller Tables', ko:'페이지 테이블 크기 줄이기', grp:'Virtualization · Memory',
    pdf:'12_Paging-Smaller Tables.pdf',
    sim:'멀티레벨 페이지 테이블 주소 분해 시각화 또는 페이지 테이블 크기 계산기(주소공간/페이지크기/PTE크기 입력 → 선형 테이블 크기 vs 멀티레벨 절감 비교).' },
  { num:13, slug:'13-swapping', file:'13-swapping.html', pages:44,
    en:'Swapping (Beyond Physical Memory)', ko:'스와핑 · 물리 메모리 너머', grp:'Virtualization · Memory',
    pdf:'13_Swapping.pdf',
    sim:'페이지 교체 시뮬레이터: 참조열 + 프레임 수 입력 → FIFO / LRU / OPT 별 page fault 수와 프레임 상태를 단계별로 비교. (Belady anomaly도 보여주면 좋음)' },
  { num:14, slug:'14-io-devices', file:'14-io-devices.html', pages:37,
    en:'I/O Devices', ko:'입출력 장치', grp:'Persistence',
    pdf:'14_IO Devices.pdf',
    sim:'Polling vs Interrupt 타임라인 비교(CPU가 낭비/활용되는 구간 시각화) 또는 PIO vs DMA에서 CPU 점유 비교 애니메이션.' },
  { num:15, slug:'15-file-systems', file:'15-file-systems.html', pages:26,
    en:'Files & Directories', ko:'파일과 디렉터리', grp:'Persistence',
    pdf:'15_File Systems.pdf',
    sim:'open 시 file descriptor 할당 + open file table + inode 참조 관계 시각화, 또는 link/unlink에 따른 inode reference count 변화 데모.' },
  { num:16, slug:'16-fs-implementation', file:'16-fs-implementation.html', pages:25,
    en:'File System Implementation', ko:'파일 시스템 구현', grp:'Persistence',
    pdf:'16_File System Implementation.pdf',
    sim:'inode 최대 파일 크기 계산기(direct/single/double/triple indirect 포인터 수 + 블록 크기 입력 → 최대 크기), 또는 경로 탐색(path lookup) 단계별 walker.' },
  { num:17, slug:'17-threads', file:'17-threads.html', pages:29,
    en:'Threads (Concurrency Intro)', ko:'스레드 · 동시성 입문', grp:'Concurrency',
    pdf:'17_Threads.pdf',
    sim:'두 스레드가 공유 변수 counter를 증가시킬 때 명령 인터리빙(load/add/store)에 따라 lost update가 발생하는 race condition 데모(인터리빙 순서를 바꿔가며 결과 변화 확인).' },
  { num:18, slug:'18-locks', file:'18-locks.html', pages:43,
    en:'Locks', ko:'락(상호 배제)', grp:'Concurrency',
    pdf:'18_Locks.pdf',
    sim:'test-and-set / CAS로 lock을 구현했을 때 두 스레드의 acquire 경쟁 인터리빙 데모, 또는 spin vs sleep(yield) 비교 시각화.' },
  { num:19, slug:'19-condition-variables', file:'19-condition-variables.html', pages:30,
    en:'Condition Variables', ko:'조건 변수', grp:'Concurrency',
    pdf:'19_Condition Variables.pdf',
    sim:'생산자-소비자(bounded buffer) 애니메이션: produce/consume 버튼으로 버퍼 상태, wait/signal, 그리고 “if 대신 while로 검사해야 하는 이유”를 보여주는 데모.' },
  { num:20, slug:'20-semaphores', file:'20-semaphores.html', pages:27,
    en:'Semaphores', ko:'세마포어', grp:'Concurrency',
    pdf:'20_Semaphore.pdf',
    sim:'세마포어 값 추적기: P(wait)/V(post) 버튼에 따라 정수 값과 대기 큐 변화 시각화(음수면 대기 중인 스레드 수). 카운팅/바이너리 세마포어 둘 다.' },
  { num:21, slug:'21-concurrency-problems', file:'21-concurrency-problems.html', pages:39,
    en:'Common Concurrency Problems', ko:'동시성 버그', grp:'Concurrency',
    pdf:'21_Common Concurrency Problems.pdf',
    sim:'데드락 4조건 + circular wait 시각화(자원-스레드 그래프에서 사이클 형성), 또는 dining philosophers에서 데드락 발생/예방(lock ordering) 데모.' },
];

const CONTRACT = `
당신은 한국 대학생을 위한 운영체제(OSTEP 기반, 영강) 시험공부용 인터랙티브 웹페이지를 제작합니다.
독자는 한국인 학생이며 시험은 영어 강의 기준입니다. 따라서:
- 설명은 한국어로 깊이 있게 쓰되, 핵심 용어는 영어를 반드시 병기(<span class="term">TLB</span> 처럼, 또는 "락(lock)" 형태).
- 모든 슬라이드의 개념/숫자/예제/다이어그램을 빠짐없이 충실히 반영. 슬라이드를 건너뛰지 말 것. 관련 슬라이드는 하나의 섹션으로 자연스럽게 묶되 내용 손실 금지.
- 단순 요약이 아니라 "학생이 이걸로 시험 준비를 완벽히 할 수 있게" 충분히 풍부하게. 보통 6~10개의 h2 섹션.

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
1) 표준 예시 ${EXEMPLAR} 를 Read 해 기대 구조/품질 기준을 파악.
2) 원본 PDF ${ROOT}/${lec.pdf} 전체(${lec.pages}p)를 Read(20p씩 나눠 끝까지). 슬라이드의 모든 개념/숫자/예제/다이어그램을 확인.
3) 생성된 페이지 ${path} 를 Read.

【반드시 확인할 것】
- 내용 충실성: 빠진 슬라이드/개념/중요한 숫자·예제가 있는가? 사실/계산 오류는 없는가?
- 구조 계약: <body data-lecture="${lec.slug}">, 빈 #sidebar/#toc/#lec-footer, #mark-complete, ../assets/style.css 와 ../assets/app.js 링크, topbar PDF href=../../${lec.pdf} 가 정확한가?
- 컴포넌트: lec-hero, tldr, objectives, 최소 1개 SVG 다이어그램, 워크드 예제, 인터랙티브 컴포넌트, exam 콜아웃, 요약표, 퀴즈(객관식4+서술형1)가 있는가?
- 테마 안전성: 인라인 SVG/JS/스타일에 다크모드를 깨뜨리는 하드코딩 색(예: 고정 #fff 배경, black 텍스트)이 있는가? (CSS 변수/클래스를 써야 함)
- JS 오류 위험: 페이지 전용 <script>의 명백한 버그, 닫히지 않은 태그, escape 안 된 < > 등.
- 퀴즈 정답(data-correct) 위치가 실제로 맞는가? 해설이 정확한가?

각 문제를 severity(high/med/low)와 함께, 구체적 수정 지침(suggested_fix)으로 보고하라. 파일을 수정하지는 말 것(검수만). 큰 문제가 없으면 pass=true.`;
}

function fixPrompt(lec, findings) {
  const path = SITE + '/lectures/' + lec.file;
  return `운영체제 학습 페이지 ${path} 에 검수에서 발견된 문제가 있다. 이를 모두 고쳐 파일을 다시 Write 하라.

【수정할 문제 목록】
${findings.map((f,i)=>`${i+1}. [${f.severity}] (${f.area||'-'}) ${f.issue}\n   → 수정지침: ${f.suggested_fix||''}`).join('\n')}

【절차】
1) 현재 파일 ${path} 를 Read.
2) 필요하면 원본 PDF ${ROOT}/${lec.pdf} 의 해당 페이지와 표준 예시 ${EXEMPLAR} 를 Read 해 정확히 보강.
3) 디자인 계약(빈 #sidebar/#toc/#lec-footer, data-lecture="${lec.slug}", 테마 안전 색상, app.js/style.css 링크 유지)을 절대 깨지 않으면서 high/med 문제를 모두 해결.
4) 수정된 전체 HTML을 같은 경로에 Write(덮어쓰기).

다른 파일은 건드리지 말 것. 수정 후 무엇을 고쳤는지 보고하라.`;
}

const BUILD_SCHEMA = {
  type:'object', additionalProperties:false,
  required:['ok','sections','components','simulator','concerns'],
  properties:{
    ok:{type:'boolean', description:'파일을 성공적으로 Write 했는가'},
    sections:{type:'integer', description:'h2 섹션 개수'},
    components:{type:'array', items:{type:'string'}, description:'사용한 컴포넌트들(예: svg-diagram, sim, quiz:5, summary-table, tabs)'},
    simulator:{type:'string', description:'구현한 인터랙티브 컴포넌트 한 줄 설명(없으면 none)'},
    concerns:{type:'array', items:{type:'string'}, description:'스스로 우려되는 점(없으면 빈 배열)'},
  },
};
const REVIEW_SCHEMA = {
  type:'object', additionalProperties:false,
  required:['pass','slidesCovered','findings'],
  properties:{
    pass:{type:'boolean'},
    slidesCovered:{type:'string', description:'all 또는 partial+설명'},
    findings:{type:'array', items:{
      type:'object', additionalProperties:false,
      required:['severity','area','issue','suggested_fix'],
      properties:{
        severity:{type:'string', enum:['high','med','low']},
        area:{type:'string'},
        issue:{type:'string'},
        suggested_fix:{type:'string'},
      },
    }},
  },
};
const FIX_SCHEMA = {
  type:'object', additionalProperties:false,
  required:['fixed','addressed','notes'],
  properties:{
    fixed:{type:'boolean'},
    addressed:{type:'array', items:{type:'string'}},
    notes:{type:'string'},
  },
};

log('Building ' + LECTURES.length + ' lecture pages (12–21) — pipeline build→review→fix');

const results = await pipeline(
  LECTURES,
  // Stage 1: BUILD
  (lec) => agent(buildPrompt(lec), { label:'build:L'+lec.num, phase:'Build', schema: BUILD_SCHEMA })
             .then(r => ({ lec, build: r })),
  // Stage 2: REVIEW
  (prev) => agent(reviewPrompt(prev.lec), { label:'review:L'+prev.lec.num, phase:'Review', schema: REVIEW_SCHEMA })
             .then(r => ({ ...prev, review: r })),
  // Stage 3: FIX (conditional)
  (prev) => {
    const r = prev.review;
    const sev = (r && r.findings || []).filter(f => f.severity === 'high' || f.severity === 'med');
    if (!r || (r.pass && sev.length === 0) || sev.length === 0) {
      return { ...prev, fix: { fixed:false, addressed:[], notes:'no high/med findings — skipped' } };
    }
    return agent(fixPrompt(prev.lec, sev), { label:'fix:L'+prev.lec.num, phase:'Fix', schema: FIX_SCHEMA })
             .then(f => ({ ...prev, fix: f }));
  }
);

// Summarize
const summary = results.filter(Boolean).map(x => ({
  num: x.lec.num,
  file: x.lec.file,
  builtOk: x.build && x.build.ok,
  sections: x.build && x.build.sections,
  simulator: x.build && x.build.simulator,
  reviewPass: x.review && x.review.pass,
  slidesCovered: x.review && x.review.slidesCovered,
  highMedFindings: (x.review && x.review.findings || []).filter(f=>f.severity!=='low').length,
  fixed: x.fix && x.fix.fixed,
}));
log('Done. ' + summary.filter(s=>s.builtOk).length + '/' + LECTURES.length + ' built.');
return { summary };
