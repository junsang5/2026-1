export const meta = {
  name: 'audit-os-lectures-1-7',
  description: 'Independent completeness audit of OS lecture pages 1–7 vs source slides, then fill real gaps',
  phases: [
    { title: 'Audit', detail: 'per lecture: re-read all PDF slides + page, find omissions/distortions' },
    { title: 'Fill',  detail: 'patch pages that have major gaps or distortions' },
  ],
};

const ROOT = '/Users/ohjunsang/Desktop/os_test';
const SITE = ROOT + '/study-site';
const EXEMPLAR = SITE + '/lectures/11-tlb.html';

const LECTURES = [
  { num:1, file:'01-intro.html',               slug:'01-intro',              pages:40, pdf:'01_Introduction to Operating Systems.pdf' },
  { num:2, file:'02-processes.html',           slug:'02-processes',          pages:30, pdf:'02_Processes.pdf' },
  { num:3, file:'03-lde.html',                 slug:'03-lde',                pages:25, pdf:'03_Limited Direct Execution.pdf' },
  { num:4, file:'04-scheduling.html',          slug:'04-scheduling',         pages:22, pdf:'04_Scheduling-Introdcution.pdf' },
  { num:5, file:'05-mlfq.html',                slug:'05-mlfq',               pages:28, pdf:'05_Scheduling-MLFQ & Proportional Share.pdf' },
  { num:6, file:'06-advanced-scheduling.html', slug:'06-advanced-scheduling', pages:30, pdf:'06_Advanced Scheduling.pdf' },
  { num:7, file:'07-virtual-memory.html',      slug:'07-virtual-memory',     pages:31, pdf:'07_Virtual Memory.pdf' },
];

function auditPrompt(lec) {
  const path = SITE + '/lectures/' + lec.file;
  return `당신은 매우 엄격한 "완전성 감사관"이다. 목표는 운영체제 강의 슬라이드(PDF) 내용 중 생성된 학습 페이지(HTML)에서 빠지거나 왜곡된 것을 빠짐없이 찾아내는 것이다. 기본 가정: "무언가 빠져 있다"고 의심하고 슬라이드 단위로 대조하라.

【절차】
1) 원본 PDF ${ROOT}/${lec.pdf} 전체 ${lec.pages}페이지를 Read(20p 제한 → 1-20, 21-${lec.pages} 등으로 나눠 끝까지 반드시 전부). 개념·정의·숫자·공식·예제·다이어그램·코드·표까지 정확히 파악.
2) 생성된 페이지 ${path} 를 Read.
3) 슬라이드를 하나씩 보며, 핵심 내용이 페이지에 (a) 충실히 있음 / (b) 일부만 / (c) 없음 / (d) 잘못 표현됨 중 무엇인지 판정.

【판정 기준】
- 제목/목차/섹션표지/로고 슬라이드 → 내용 아님, 누락으로 치지 말 것.
- major = 학생이 시험에 필요한 개념/정의/공식/구체적 예제·숫자/중요 다이어그램이 빠짐.
- distortion = 페이지에 있으나 슬라이드와 다르게 틀림(숫자/논리/정답 오류).
- minor = 사소한 보충/중복/표현 차이.
- 페이지가 슬라이드보다 풍부한 것(추가 설명·시뮬레이터)은 문제 아님.

각 gap을 {slide, severity(major/minor/distortion), missing(구체적으로), fix(보강 방법)}로 보고. 파일 수정 금지(감사만). 슬라이드를 실제로 전부 본 뒤 판정. major/distortion이 없으면 verdict='complete'.`;
}

function fillPrompt(lec, gaps) {
  const path = SITE + '/lectures/' + lec.file;
  return `운영체제 학습 페이지 ${path} 에 슬라이드 대비 누락/왜곡이 발견되었다. 아래를 보강·수정해 파일을 다시 Write 하라.

【보강할 항목】
${gaps.map((g,i)=>`${i+1}. [${g.severity}] (슬라이드 ${g.slide}) 누락: ${g.missing}\n   → 보강 방법: ${g.fix||''}`).join('\n')}

【절차】 1) ${path} 와 ${ROOT}/${lec.pdf} 의 해당 슬라이드 Read. 2) 필요시 ${EXEMPLAR} 컴포넌트 참고. 3) 누락은 적절한 섹션/표/콜아웃/다이어그램으로 자연스럽게 추가, 왜곡은 정확히 수정, 기존 좋은 내용 보존(삭제 금지). 4) 디자인 계약 유지: <body data-lecture="${lec.slug}">, 빈 #sidebar/#toc/#lec-footer, #mark-complete, ../assets/style.css·../assets/app.js 링크, 모든 색 CSS 변수/제공 클래스만(다크모드 안전), 코드 < > escape. 5) 같은 경로에 Write(덮어쓰기). 다른 파일 금지. 무엇을 추가/수정했는지 보고.`;
}

const AUDIT_SCHEMA = { type:'object', additionalProperties:false, required:['slidesTotal','slidesFullyCovered','verdict','gaps','notes'],
  properties:{ slidesTotal:{type:'integer'}, slidesFullyCovered:{type:'integer'}, verdict:{type:'string',enum:['complete','minor-gaps','major-gaps']},
    gaps:{type:'array', items:{ type:'object', additionalProperties:false, required:['slide','severity','missing','fix'],
      properties:{ slide:{type:'string'}, severity:{type:'string',enum:['major','minor','distortion']}, missing:{type:'string'}, fix:{type:'string'} } }},
    notes:{type:'string'} } };
const FILL_SCHEMA = { type:'object', additionalProperties:false, required:['fixed','added','notes'],
  properties:{ fixed:{type:'boolean'}, added:{type:'array',items:{type:'string'}}, notes:{type:'string'} } };

log('Independent completeness audit of lectures 1–7 vs source slides');

const results = await pipeline(
  LECTURES,
  (lec) => agent(auditPrompt(lec), { label:'audit:L'+lec.num, phase:'Audit', schema: AUDIT_SCHEMA }).then(a => ({ lec, audit: a })),
  (prev) => {
    const a = prev.audit;
    const actionable = (a && a.gaps || []).filter(g => g.severity === 'major' || g.severity === 'distortion');
    if (!a || actionable.length === 0) return { ...prev, fill: { fixed:false, added:[], notes:'no major/distortion gaps' }, actionable:0 };
    return agent(fillPrompt(prev.lec, actionable), { label:'fill:L'+prev.lec.num, phase:'Fill', schema: FILL_SCHEMA }).then(f => ({ ...prev, fill: f, actionable: actionable.length }));
  }
);

const summary = results.filter(Boolean).map(x => ({
  num:x.lec.num, slidesTotal:x.audit&&x.audit.slidesTotal, fullyCovered:x.audit&&x.audit.slidesFullyCovered,
  verdict:x.audit&&x.audit.verdict,
  major:(x.audit&&x.audit.gaps||[]).filter(g=>g.severity==='major').length,
  distortion:(x.audit&&x.audit.gaps||[]).filter(g=>g.severity==='distortion').length,
  minor:(x.audit&&x.audit.gaps||[]).filter(g=>g.severity==='minor').length,
  filled:x.fill&&x.fill.fixed, added:x.fill&&x.fill.added,
  gaps:(x.audit&&x.audit.gaps||[]).filter(g=>g.severity!=='minor'),
}));
const totMajor = summary.reduce((s,x)=>s+(x.major||0),0);
const totDist = summary.reduce((s,x)=>s+(x.distortion||0),0);
log('Audit done. major=' + totMajor + ', distortions=' + totDist + ', patched=' + summary.filter(s=>s.filled).length);
return { summary, totals:{ major: totMajor, distortion: totDist } };
