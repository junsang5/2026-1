export const meta = {
  name: 'animate-diagrams',
  description: 'Add step-through explanatory animations to FLOW diagrams across lecture pages (selective, concept-driven)',
  phases: [ { title: 'Animate', detail: 'per lecture: animate only diagrams that depict a process/flow' } ],
};

const SITE = '/Users/ohjunsang/Desktop/os_test/study-site';
const REF = SITE + '/lectures/11-tlb.html';

const LECTURES = [
  '01-intro','02-processes','03-lde','04-scheduling','05-mlfq','06-advanced-scheduling',
  '07-virtual-memory','08-segmentation','09-free-space','10-paging-intro','11-tlb',
  '12-paging-smaller-tables','13-swapping','14-io-devices','15-file-systems','16-fs-implementation',
  '17-threads','18-locks','19-condition-variables','20-semaphores','21-concurrency-problems',
];

function prompt(slug, idx) {
  const path = SITE + '/lectures/' + slug + '.html';
  return `이 운영체제 강의 페이지의 다이어그램에 "설명에 도움이 되는" 단계별 애니메이션을 추가하라. 장식이 아니라, 다이어그램이 나타내는 **과정을 순서대로 보여주는** 애니메이션이다.

대상 파일: ${path}

【가장 중요한 원칙 — 선별】
- 애니메이션은 **흐름/과정/순서/데이터 이동을 나타내는 다이어그램에만** 추가한다. 예: 주소 변환(CPU→MMU→TLB→메모리), 제어 흐름(trap→handler→return), page fault 경로, 요청 처리 단계, 포인터 따라가기(inode→블록), 컨텍스트 스위치 순서 등.
- **건드리지 말 것(SKIP)**: 단순 메모리 레이아웃, 비트필드 그림, 정적 구조도, 박스 하나짜리 그림, 표 — 여기에 애니메이션을 넣으면 오히려 방해다.
- 한 페이지에서 보통 0~2개 다이어그램만 해당된다. 적합한 다이어그램이 없으면 **아무것도 추가하지 말고 skipped로 보고**하라. 무리해서 넣지 말 것.

【작업 순서】
1) ${path} 를 Read 해 <figure class="diagram"> 들을 살펴보고, 위 기준에 맞는 "흐름" 다이어그램을 고른다. (참고용으로 ${REF} 의 1번 다이어그램 구조를 봐도 좋다.)
2) 고른 다이어그램마다 아래 방식으로 애니메이션을 추가(기존 내용은 보존, Edit로 최소 변경):
   a) 해당 <svg ...> 태그에 고유 id 부여: id="anim${idx}d1" (둘째 다이어그램은 d2).
   b) 각 단계에서 강조할 SVG 요소(rect/text/line/path 등)에 고유 id를 부여한다 (없으면 추가). id는 "anim${idx}d1_e1" 처럼 충돌 없게.
   c) 그 <figure> 바로 뒤에 컨트롤과 캡션을 삽입:
      <div class="dg-anim"><button class="btn" id="anim${idx}d1P">▶ 동작 보기</button><button class="btn ghost" id="anim${idx}d1R">↺</button></div>
      <div class="dg-cap" id="anim${idx}d1C"></div>
   d) 이어서 그 다이어그램 전용 <script>(IIFE)를 삽입(아래 템플릿 사용, 모든 id를 위에서 정한 것으로 교체). steps 배열에 단계별 {ids:[강조할 요소 id들], cap:"한국어 설명(핵심 용어는 영어 병기)"}를 넣는다. 단계 순서는 그 개념의 실제 동작 순서여야 한다(정확성 필수).

【삽입할 스크립트 템플릿】
<script>(function(){
  var svg=document.getElementById("anim${idx}d1"); if(!svg) return;
  var steps=[
    {ids:["anim${idx}d1_e1"], cap:"1단계 설명"},
    {ids:["anim${idx}d1_e2","anim${idx}d1_e3"], cap:"2단계 설명"}
  ];
  var cap=document.getElementById("anim${idx}d1C"), play=document.getElementById("anim${idx}d1P"), rst=document.getElementById("anim${idx}d1R");
  var i=-1, timer=null;
  function clearHl(){ svg.querySelectorAll(".dg-hl").forEach(function(e){e.classList.remove("dg-hl");}); }
  function show(k){ clearHl(); steps[k].ids.forEach(function(id){var e=document.getElementById(id); if(e)e.classList.add("dg-hl");}); cap.className="dg-cap show"; cap.innerHTML='<span class="n">'+(k+1)+"/"+steps.length+'</span><span>'+steps[k].cap+"</span>"; }
  function stop(){ if(timer){clearInterval(timer);timer=null;} play.textContent="▶ 동작 보기"; }
  function start(){ if(timer){stop();return;} svg.classList.add("dg-playing"); play.textContent="⏸ 정지"; if(i>=steps.length-1)i=-1; timer=setInterval(function(){ i++; if(i>=steps.length){stop();return;} show(i); }, 1600); }
  play.onclick=start;
  rst.onclick=function(){ stop(); clearHl(); svg.classList.remove("dg-playing"); cap.className="dg-cap"; i=-1; };
})();</script>

【규칙】
- 색/스타일은 제공된 클래스(.dg-anim, .dg-cap, .dg-hl, .btn)만 사용. dg-hl이 자동으로 강조색을 입힌다.
- 강조하면 좋은 것: 박스(rect)와 그 라벨(text), 화살표(line/path)를 함께 같은 단계 ids에 넣으면 흐름이 또렷하다.
- 단계는 보통 3~6개. 각 cap은 한 문장으로 그 단계에서 무슨 일이 일어나는지.
- 기존 시뮬레이터/스크립트/내용을 깨지 말 것. 오직 id 부여 + 컨트롤/스크립트 "추가"만. 전체 재작성 금지(Edit로 부분 수정).
- 삽입한 모든 id가 실제로 존재하는지 확인.

작업 후 무엇을(어느 다이어그램에 몇 단계) 애니메이션했는지, 또는 적합한 게 없어 skip했는지 보고하라.`;
}

const SCHEMA = { type:'object', additionalProperties:false, required:['animatedDiagrams','totalSteps','skipped','note'],
  properties:{ animatedDiagrams:{type:'integer'}, totalSteps:{type:'integer'}, skipped:{type:'boolean'}, note:{type:'string'} } };

log('Adding explanatory step-through animations to flow diagrams across ' + LECTURES.length + ' lectures');

const results = await parallel(LECTURES.map(function (slug, i) {
  return function () { return agent(prompt(slug, i + 1), { label:'anim:' + slug, phase:'Animate', schema: SCHEMA }).then(function (r) { return { slug: slug, r: r }; }); };
}));

const summary = results.filter(Boolean).map(function (x) {
  return { lec:x.slug, diagrams:x.r&&x.r.animatedDiagrams, steps:x.r&&x.r.totalSteps, skipped:x.r&&x.r.skipped, note:x.r&&x.r.note };
});
const tot = summary.reduce(function(a,s){return a+(s.diagrams||0);},0);
log('Done. animated ' + tot + ' diagrams across ' + summary.filter(function(s){return s.diagrams;}).length + ' lectures.');
return { summary, totalDiagrams: tot };
