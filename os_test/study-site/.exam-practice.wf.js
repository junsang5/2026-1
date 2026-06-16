export const meta = {
  name: 'add-exam-practice',
  description: 'Add English exam-style practice (True/False, Fill-in-blank, Descriptive) to 20 lecture pages',
  phases: [ { title: 'Author', detail: 'per lecture: read page, author English exam questions, insert before complete-row' } ],
};

const SITE = '/Users/ohjunsang/Desktop/os_test/study-site';
const REF = SITE + '/lectures/11-tlb.html';

const LECTURES = [
  '01-intro','02-processes','03-lde','04-scheduling','05-mlfq','06-advanced-scheduling',
  '07-virtual-memory','08-segmentation','09-free-space','10-paging-intro',
  '12-paging-smaller-tables','13-swapping','14-io-devices','15-file-systems','16-fs-implementation',
  '17-threads','18-locks','19-condition-variables','20-semaphores','21-concurrency-problems',
];

function prompt(slug) {
  const path = SITE + '/lectures/' + slug + '.html';
  return `이 운영체제 강의 학습 페이지에 "시험 대비 실전 문제" 섹션을 추가하라. 시험은 영어로 출제되며 유형은 True/False, Fill-in-the-blank, Descriptive 세 가지다.

【절차】
1) 대상 페이지를 Read: ${path}  (이 페이지의 실제 내용에 근거해서만 문제를 출제할 것. 페이지에 없는 내용/엉뚱한 사실 금지.)
2) 형식 참고용으로 ${REF} 의 맨 아래 "📝 시험 대비 실전 문제" 섹션을 Read 해 마크업 구조를 그대로 따른다.
3) 아래 형식대로 섹션 HTML을 만들고, Edit 도구로 페이지의 <div class="complete-row"> 바로 앞에 삽입한다.

【중요 — 언어 규칙】
- 문제(질문) 텍스트는 반드시 **영어**: T/F 문장, 빈칸 문장, 서술형 prompt 모두 영어.
- 해설(해설/모범답안/채점 포인트)은 **한국어**(핵심 용어는 영어 병기). 한국 학생의 이해를 돕기 위함.

【삽입 방법(정확히)】
- 페이지에서 다음 블록을 찾는다(들여쓰기까지 파일에서 읽은 그대로):
      <div class="complete-row">
        <input type="checkbox" id="mark-complete">
- Edit: old_string = 위 두 줄(파일에 있는 그대로), new_string = [너의 실전문제 섹션 전체] + 줄바꿈 + 위 두 줄. 즉 complete-row 바로 앞에 섹션을 끼워 넣는다. 다른 부분은 절대 변경 금지. 이미 같은 섹션이 있으면 중복 추가하지 말 것.

【섹션 형식(이 구조를 그대로 사용)】
<h2>📝 시험 대비 실전 문제 <span class="en">Exam-style Practice</span></h2>
<div class="callout exam"><span class="h">출제 형식</span> 실제 시험은 <strong>True/False · Fill-in-the-blank · Descriptive</strong>로 영어로 출제됩니다. 문제는 영어, 해설은 한국어입니다.</div>

<h3>① True / False</h3>
<!-- 5문항. 각 문항은 아래 구조. 정답 버튼에 data-correct="1". 참/거짓 비율은 섞을 것. -->
<div class="quiz tf" data-answer>
  <div class="q"><span class="qn">1</span>[영어 진술문]</div>
  <button class="opt">⭕ True</button>
  <button class="opt" data-correct="1">❌ False</button>
  <div class="explain"><span class="h">해설</span> <strong>True/False.</strong> [한국어 해설]</div>
</div>
<!-- (정답이 True면 첫 버튼에 data-correct="1") -->

<h3>② Fill-in-the-blank</h3>
<div class="fib">
  <p class="hint">빈칸을 클릭하면 정답이 나타납니다. (Click each blank to reveal the answer.)</p>
  <ol>
    <li>[영어 문장에 빈칸] ... <span class="blank" data-a="정답"></span> ...</li>
    <!-- 5문장 이상, 빈칸 총 6개 이상. data-a 에 정답(영어 용어). <span class="blank"> 안은 비워둠. -->
  </ol>
</div>

<h3>③ Descriptive</h3>
<details class="reveal">
  <summary>1. [영어 서술형 질문]</summary>
  <div class="ans"><strong>모범답안.</strong> [한국어 모범답안, 핵심 용어 영어 병기]
    <div class="pts"><b>채점 포인트:</b> ① … ② … ③ …</div>
  </div>
</details>
<!-- 서술형 3문항 -->

【수량/품질】 T/F 5문항, 빈칸 문장 5개 이상(빈칸 6개 이상), 서술형 3문항. 이 강의의 핵심 개념·정의·숫자·비교·함정을 시험에 나올 법하게 다룰 것. data-correct 위치와 해설의 정답이 일치해야 한다. 빈칸 정답은 짧은 영어 용어로.

작업 후 무엇을 추가했는지 보고하라.`;
}

const SCHEMA = { type:'object', additionalProperties:false, required:['ok','tfCount','blankCount','descriptiveCount','notes'],
  properties:{ ok:{type:'boolean'}, tfCount:{type:'integer'}, blankCount:{type:'integer'}, descriptiveCount:{type:'integer'}, notes:{type:'string'} } };

log('Adding English exam-practice sections to ' + LECTURES.length + ' lectures');

const results = await parallel(LECTURES.map(function (slug) {
  return function () { return agent(prompt(slug), { label:'exam:'+slug, phase:'Author', schema: SCHEMA }).then(function (r) { return { slug: slug, r: r }; }); };
}));

const summary = results.filter(Boolean).map(function (x) {
  return { slug:x.slug, ok:x.r&&x.r.ok, tf:x.r&&x.r.tfCount, blanks:x.r&&x.r.blankCount, desc:x.r&&x.r.descriptiveCount };
});
log('Done. ' + summary.filter(function(s){return s.ok;}).length + '/' + LECTURES.length + ' updated.');
return { summary };
