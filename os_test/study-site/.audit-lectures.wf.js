export const meta = {
  name: 'audit-os-lectures',
  description: 'Independent completeness audit of OS lecture pages vs source slides, then fill any real gaps',
  phases: [
    { title: 'Audit', detail: 'per lecture: re-read all PDF slides + page, find omissions/distortions' },
    { title: 'Fill',  detail: 'patch pages that have major gaps or distortions' },
  ],
};

const ROOT = '/Users/ohjunsang/Desktop/os_test';
const SITE = ROOT + '/study-site';
const EXEMPLAR = SITE + '/lectures/11-tlb.html';

const LECTURES = [
  { num:11, file:'11-tlb.html',                  slug:'11-tlb',                  pages:21, pdf:'11_Translation Lookaside Buffers.pdf' },
  { num:12, file:'12-paging-smaller-tables.html', slug:'12-paging-smaller-tables', pages:26, pdf:'12_Paging-Smaller Tables.pdf' },
  { num:13, file:'13-swapping.html',             slug:'13-swapping',             pages:44, pdf:'13_Swapping.pdf' },
  { num:14, file:'14-io-devices.html',           slug:'14-io-devices',           pages:37, pdf:'14_IO Devices.pdf' },
  { num:15, file:'15-file-systems.html',         slug:'15-file-systems',         pages:26, pdf:'15_File Systems.pdf' },
  { num:16, file:'16-fs-implementation.html',    slug:'16-fs-implementation',    pages:25, pdf:'16_File System Implementation.pdf' },
  { num:17, file:'17-threads.html',              slug:'17-threads',              pages:29, pdf:'17_Threads.pdf' },
  { num:18, file:'18-locks.html',                slug:'18-locks',                pages:43, pdf:'18_Locks.pdf' },
  { num:19, file:'19-condition-variables.html',  slug:'19-condition-variables',  pages:30, pdf:'19_Condition Variables.pdf' },
  { num:20, file:'20-semaphores.html',           slug:'20-semaphores',           pages:27, pdf:'20_Semaphore.pdf' },
  { num:21, file:'21-concurrency-problems.html', slug:'21-concurrency-problems', pages:39, pdf:'21_Common Concurrency Problems.pdf' },
];

function auditPrompt(lec) {
  const path = SITE + '/lectures/' + lec.file;
  return `당신은 매우 엄격한 "완전성 감사관"이다. 목표는 운영체제 강의 슬라이드(PDF)의 내용 중 생성된 학습 페이지(HTML)에서 빠지거나 왜곡된 것을 빠짐없이 찾아내는 것이다. 기본 가정: "무언가 빠져 있다"고 의심하고 슬라이드 단위로 대조하라.

【절차】
1) 원본 PDF ${ROOT}/${lec.pdf} 전체 ${lec.pages}페이지를 Read 하라(20p 제한 → 1-20, 21-${lec.pages} 등으로 나눠 끝까지 반드시 전부). 슬라이드 이미지가 그대로 보이므로 개념·정의·숫자·공식·예제·다이어그램·코드·표·미묘한 단서까지 정확히 파악하라.
2) 생성된 페이지 ${path} 를 Read 하라.
3) 슬라이드를 하나씩 보며, 그 슬라이드의 핵심 내용이 페이지에 (a) 충실히 있음 / (b) 일부만 있음 / (c) 없음 / (d) 잘못 표현됨 중 무엇인지 판정하라.

【중요 판정 기준】
- 제목 슬라이드, 목차/Contents, 섹션 구분(표지) 슬라이드, 로고만 있는 슬라이드 → 내용이 아니므로 누락으로 치지 말 것.
- "major" = 학생이 시험에 필요한 개념/정의/공식/구체적 예제·숫자/중요한 다이어그램이 페이지에 빠져 있음.
- "distortion" = 페이지에 있으나 슬라이드와 다르게 틀림(숫자/논리/정답 오류 등).
- "minor" = 사소한 보충 설명/중복/표현 차이 등 학습에 큰 지장 없는 것.
- 페이지가 슬라이드보다 더 풍부한 것(추가 설명·시뮬레이터)은 문제 아님.

각 gap을 {slide(슬라이드 번호/제목), severity(major/minor/distortion), missing(무엇이 빠졌나 구체적으로), fix(어떻게 보강할지)}로 보고하라. 파일은 수정하지 말 것(감사만). 슬라이드 전부를 실제로 본 뒤 판정하라. major/distortion이 하나도 없으면 verdict='complete'.`;
}

function fillPrompt(lec, gaps) {
  const path = SITE + '/lectures/' + lec.file;
  return `운영체제 학습 페이지 ${path} 에 슬라이드 대비 누락/왜곡이 발견되었다. 아래 항목을 보강·수정해 파일을 다시 Write 하라.

【보강할 항목】
${gaps.map((g,i)=>`${i+1}. [${g.severity}] (슬라이드 ${g.slide}) 누락: ${g.missing}\n   → 보강 방법: ${g.fix||''}`).join('\n')}

【절차】
1) 현재 파일 ${path} 와 원본 PDF ${ROOT}/${lec.pdf} 의 해당 슬라이드를 Read 해 정확한 내용을 확인.
2) 필요하면 표준 예시 ${EXEMPLAR} 의 컴포넌트 사용법을 참고.
3) 위 누락 내용을 적절한 섹션/표/콜아웃/다이어그램으로 자연스럽게 추가하고, 왜곡은 정확히 수정. 기존의 좋은 내용은 보존(삭제 금지).
4) 디자인 계약을 반드시 유지: <body data-lecture="${lec.slug}">, 빈 #sidebar/#toc/#lec-footer, #mark-complete, ../assets/style.css 와 ../assets/app.js 링크, 모든 색은 CSS 변수/제공 클래스만(다크모드 안전), 코드의 < > 는 &lt; &gt; escape.
5) 수정된 전체 HTML을 같은 경로에 Write(덮어쓰기).

다른 파일은 절대 건드리지 말 것. 무엇을 추가/수정했는지 보고하라.`;
}

const AUDIT_SCHEMA = {
  type:'object', additionalProperties:false,
  required:['slidesTotal','slidesFullyCovered','verdict','gaps','notes'],
  properties:{
    slidesTotal:{type:'integer'},
    slidesFullyCovered:{type:'integer'},
    verdict:{type:'string', enum:['complete','minor-gaps','major-gaps']},
    gaps:{type:'array', items:{
      type:'object', additionalProperties:false,
      required:['slide','severity','missing','fix'],
      properties:{
        slide:{type:'string'},
        severity:{type:'string', enum:['major','minor','distortion']},
        missing:{type:'string'},
        fix:{type:'string'},
      },
    }},
    notes:{type:'string'},
  },
};
const FILL_SCHEMA = {
  type:'object', additionalProperties:false,
  required:['fixed','added','notes'],
  properties:{
    fixed:{type:'boolean'},
    added:{type:'array', items:{type:'string'}},
    notes:{type:'string'},
  },
};

log('Independent completeness audit of ' + LECTURES.length + ' lecture pages vs source slides');

const results = await pipeline(
  LECTURES,
  // Stage 1: AUDIT
  (lec) => agent(auditPrompt(lec), { label:'audit:L'+lec.num, phase:'Audit', schema: AUDIT_SCHEMA })
             .then(a => ({ lec, audit: a })),
  // Stage 2: FILL (only for major gaps or distortions)
  (prev) => {
    const a = prev.audit;
    const actionable = (a && a.gaps || []).filter(g => g.severity === 'major' || g.severity === 'distortion');
    if (!a || actionable.length === 0) {
      return { ...prev, fill: { fixed:false, added:[], notes:'no major/distortion gaps' }, actionable:0 };
    }
    return agent(fillPrompt(prev.lec, actionable), { label:'fill:L'+prev.lec.num, phase:'Fill', schema: FILL_SCHEMA })
             .then(f => ({ ...prev, fill: f, actionable: actionable.length }));
  }
);

const summary = results.filter(Boolean).map(x => ({
  num: x.lec.num,
  slidesTotal: x.audit && x.audit.slidesTotal,
  fullyCovered: x.audit && x.audit.slidesFullyCovered,
  verdict: x.audit && x.audit.verdict,
  major: (x.audit && x.audit.gaps || []).filter(g=>g.severity==='major').length,
  distortion: (x.audit && x.audit.gaps || []).filter(g=>g.severity==='distortion').length,
  minor: (x.audit && x.audit.gaps || []).filter(g=>g.severity==='minor').length,
  filled: x.fill && x.fill.fixed,
  added: x.fill && x.fill.added,
  gaps: (x.audit && x.audit.gaps || []).filter(g=>g.severity!=='minor'),
}));
const totMajor = summary.reduce((s,x)=>s+(x.major||0),0);
const totDist = summary.reduce((s,x)=>s+(x.distortion||0),0);
log('Audit done. major gaps=' + totMajor + ', distortions=' + totDist + ', pages patched=' + summary.filter(s=>s.filled).length);
return { summary, totals:{ major: totMajor, distortion: totDist } };
