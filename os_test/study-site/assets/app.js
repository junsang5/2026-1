/* ============================================================
   OS Study Site — Shared App Logic (vanilla JS, no deps)
   Single source of truth for lecture list + all interactivity.
   ============================================================ */
(function () {
  "use strict";

  // ---- Single source of truth: lecture list ----
  const LECTURES = [
    { num: 1,  slug: "01-intro",                file: "01-intro.html",                en: "Introduction to OS",            ko: "운영체제 개요",                grp: "Intro" },
    { num: 2,  slug: "02-processes",            file: "02-processes.html",            en: "Processes",                     ko: "프로세스",                     grp: "Virtualization · CPU" },
    { num: 3,  slug: "03-lde",                  file: "03-lde.html",                  en: "Limited Direct Execution",      ko: "제한된 직접 실행",              grp: "Virtualization · CPU" },
    { num: 4,  slug: "04-scheduling",           file: "04-scheduling.html",           en: "Scheduling: Introduction",      ko: "스케줄링 입문",                grp: "Virtualization · CPU" },
    { num: 5,  slug: "05-mlfq",                 file: "05-mlfq.html",                 en: "MLFQ & Proportional Share",     ko: "MLFQ · 비례 배분",             grp: "Virtualization · CPU" },
    { num: 6,  slug: "06-advanced-scheduling",  file: "06-advanced-scheduling.html",  en: "Multiprocessor Scheduling",     ko: "고급(멀티프로세서) 스케줄링",   grp: "Virtualization · CPU" },
    { num: 7,  slug: "07-virtual-memory",       file: "07-virtual-memory.html",       en: "Address Spaces & Virtual Memory", ko: "주소 공간 · 가상 메모리",     grp: "Virtualization · Memory" },
    { num: 8,  slug: "08-segmentation",         file: "08-segmentation.html",         en: "Segmentation",                  ko: "세그먼테이션",                 grp: "Virtualization · Memory" },
    { num: 9,  slug: "09-free-space",           file: "09-free-space.html",           en: "Free-Space Management",         ko: "빈 공간 관리",                 grp: "Virtualization · Memory" },
    { num: 10, slug: "10-paging-intro",         file: "10-paging-intro.html",         en: "Paging: Introduction",          ko: "페이징 입문",                  grp: "Virtualization · Memory" },
    { num: 11, slug: "11-tlb",                  file: "11-tlb.html",                  en: "Translation Lookaside Buffers", ko: "주소 변환 캐시(TLB)",          grp: "Virtualization · Memory" },
    { num: 12, slug: "12-paging-smaller-tables", file: "12-paging-smaller-tables.html", en: "Paging: Smaller Tables",        ko: "페이지 테이블 크기 줄이기",       grp: "Virtualization · Memory" },
    { num: 13, slug: "13-swapping",             file: "13-swapping.html",             en: "Swapping (Beyond Phys. Memory)",ko: "스와핑 · 물리 메모리 너머",      grp: "Virtualization · Memory" },
    { num: 14, slug: "14-io-devices",           file: "14-io-devices.html",           en: "I/O Devices",                   ko: "입출력 장치",                  grp: "Persistence" },
    { num: 15, slug: "15-file-systems",         file: "15-file-systems.html",         en: "Files & Directories",           ko: "파일과 디렉터리",               grp: "Persistence" },
    { num: 16, slug: "16-fs-implementation",    file: "16-fs-implementation.html",    en: "File System Implementation",    ko: "파일 시스템 구현",              grp: "Persistence" },
    { num: 17, slug: "17-threads",              file: "17-threads.html",              en: "Threads (Concurrency Intro)",   ko: "스레드 · 동시성 입문",          grp: "Concurrency" },
    { num: 18, slug: "18-locks",                file: "18-locks.html",                en: "Locks",                         ko: "락(상호 배제)",                grp: "Concurrency" },
    { num: 19, slug: "19-condition-variables",  file: "19-condition-variables.html",  en: "Condition Variables",           ko: "조건 변수",                    grp: "Concurrency" },
    { num: 20, slug: "20-semaphores",           file: "20-semaphores.html",           en: "Semaphores",                    ko: "세마포어",                     grp: "Concurrency" },
    { num: 21, slug: "21-concurrency-problems", file: "21-concurrency-problems.html", en: "Common Concurrency Problems",   ko: "동시성 버그",                  grp: "Concurrency" },
  ];
  window.OS_LECTURES = LECTURES;

  // ---- Glossary (single source of truth) ----
  // {term: English canonical, ko: Korean, def: Korean definition, lec: lecture #, aliases: match strings}
  var GLOSSARY = [
    // L1 Intro
    { term:"Operating System", ko:"운영체제", lec:1, aliases:["operating system","OS"], def:"하드웨어를 추상화·관리하여 프로그램 실행을 돕는 소프트웨어. 세 축은 가상화(virtualization)·동시성(concurrency)·영속성(persistence)." },
    { term:"Virtualization", ko:"가상화", lec:1, aliases:["virtualization","virtualize"], def:"물리 자원(CPU·메모리)을 각 프로세스가 독점하는 것처럼 보이게 만드는 환상(illusion)을 제공하는 것." },
    { term:"Concurrency", ko:"동시성", lec:1, aliases:["concurrency"], def:"여러 작업(스레드)이 동시에 진행될 때 공유 자원을 올바르게 다루는 문제 영역." },
    { term:"Persistence", ko:"영속성", lec:1, aliases:["persistence"], def:"전원이 꺼져도 데이터가 유지되도록 저장장치에 안전하게 보관하는 것(파일 시스템·I/O)." },
    { term:"System call", ko:"시스템 콜", lec:1, aliases:["system call","syscall"], def:"사용자 프로그램이 OS에게 일을 시키는 인터페이스. 실행 시 user→kernel 모드로 전환된다." },
    { term:"Kernel mode", ko:"커널 모드", lec:3, aliases:["kernel mode","privileged mode"], def:"특권 명령(I/O, 페이지 테이블 변경 등)을 수행할 수 있는 CPU 실행 모드. 사용자 모드와 대비." },
    { term:"User mode", ko:"사용자 모드", lec:3, aliases:["user mode"], def:"특권 명령이 제한되는 일반 실행 모드. 특권 작업은 시스템 콜로 커널에 요청한다." },
    // L2 Processes
    { term:"Process", ko:"프로세스", lec:2, aliases:["process"], def:"실행 중인 프로그램. 자신만의 주소 공간·레지스터·열린 파일 등 상태를 가진다." },
    { term:"Address space", ko:"주소 공간", lec:2, aliases:["address space","AS"], def:"프로세스가 보는 메모리의 가상 추상(코드·힙·스택). 0부터 시작하는 연속 공간처럼 보인다." },
    { term:"PCB", ko:"프로세스 제어 블록", lec:2, aliases:["PCB","process control block"], def:"OS가 각 프로세스의 상태(레지스터·PID·상태·메모리 정보)를 저장하는 자료구조." },
    { term:"fork()", ko:"fork 시스템 콜", lec:2, aliases:["fork()","fork"], def:"호출한 프로세스를 거의 그대로 복제해 자식 프로세스를 생성. 부모엔 자식 PID, 자식엔 0을 반환." },
    { term:"exec()", ko:"exec 시스템 콜", lec:2, aliases:["exec()","exec"], def:"현재 프로세스의 이미지를 새 프로그램으로 교체해 실행. fork 후 흔히 호출." },
    { term:"wait()", ko:"wait 시스템 콜", lec:2, aliases:["wait()"], def:"부모가 자식 프로세스의 종료를 기다리는 시스템 콜." },
    // L3 LDE
    { term:"Limited Direct Execution", ko:"제한된 직접 실행", lec:3, aliases:["limited direct execution","LDE"], def:"프로그램을 CPU에서 직접 실행하되, 모드·트랩·타이머로 OS가 통제를 유지하는 기법." },
    { term:"Trap", ko:"트랩", lec:3, aliases:["trap","trap table","trap handler"], def:"시스템 콜·예외·인터럽트 시 커널의 정해진 핸들러로 진입하는 메커니즘. trap table에 핸들러 주소가 등록됨." },
    { term:"Timer interrupt", ko:"타이머 인터럽트", lec:3, aliases:["timer interrupt"], def:"주기적으로 발생해 CPU 제어를 OS로 되돌려, 스케줄러가 프로세스를 교체할 수 있게 하는 인터럽트." },
    { term:"Context switch", ko:"문맥 교환", lec:3, aliases:["context switch","context-switch"], def:"실행 중 프로세스/스레드의 레지스터 상태를 저장하고 다른 것의 상태를 복원해 전환하는 동작." },
    { term:"Mechanism vs Policy", ko:"메커니즘과 정책", lec:3, aliases:["mechanism","policy"], def:"메커니즘=‘어떻게’ 하는가(예: 문맥 교환), 정책=‘무엇을/언제’ 결정(예: 어떤 프로세스를 실행). 분리하는 것이 좋은 설계." },
    // L4 Scheduling
    { term:"Turnaround time", ko:"반환 시간", lec:4, aliases:["turnaround time"], def:"작업 완료 시각 − 도착 시각. 작업이 끝나기까지 걸린 총 시간(성능 지표)." },
    { term:"Response time", ko:"응답 시간", lec:4, aliases:["response time"], def:"작업이 처음 실행되기까지 걸린 시간(도착→첫 실행). 상호작용성(반응성) 지표." },
    { term:"FIFO", ko:"선입선출 스케줄링", lec:4, aliases:["FIFO","FCFS"], def:"도착 순서대로 실행. 긴 작업이 앞에 오면 짧은 작업이 오래 기다리는 convoy effect 발생." },
    { term:"SJF", ko:"최단 작업 우선", lec:4, aliases:["SJF","shortest job first"], def:"실행 시간이 가장 짧은 작업부터. 비선점 시 평균 반환 시간 최적이지만 길이를 알아야 함." },
    { term:"STCF", ko:"최단 잔여시간 우선", lec:4, aliases:["STCF","shortest time-to-completion first","preemptive SJF"], def:"SJF의 선점형. 더 짧은 잔여시간 작업이 도착하면 선점. 평균 반환 시간에 유리." },
    { term:"Round Robin", ko:"라운드 로빈", lec:4, aliases:["Round Robin","round-robin","RR"], def:"각 작업에 타임 슬라이스를 돌아가며 부여. 응답 시간은 좋지만 반환 시간은 나빠질 수 있음." },
    { term:"Convoy effect", ko:"호위 효과", lec:4, aliases:["convoy effect"], def:"짧은 작업들이 앞선 긴 작업 뒤에 줄지어 기다리며 평균 시간이 나빠지는 현상(FIFO의 단점)." },
    // L5 MLFQ
    { term:"MLFQ", ko:"다단계 피드백 큐", lec:5, aliases:["MLFQ","multi-level feedback queue"], def:"여러 우선순위 큐로 구성. 과거 실행 행동으로 우선순위를 조정해 반환·응답을 모두 잡으려는 스케줄러." },
    { term:"Priority boost", ko:"우선순위 상승", lec:5, aliases:["priority boost"], def:"주기적으로 모든 작업을 최상위 큐로 올려 starvation을 방지하는 MLFQ 규칙." },
    { term:"Lottery scheduling", ko:"추첨 스케줄링", lec:5, aliases:["lottery scheduling"], def:"각 작업에 티켓을 주고 무작위 추첨으로 실행. 티켓 비율만큼 CPU를 비례 배분(proportional share)." },
    { term:"Stride scheduling", ko:"스트라이드 스케줄링", lec:5, aliases:["stride scheduling","stride"], def:"티켓 수에 반비례하는 stride를 pass에 더해가며, pass가 가장 작은 작업을 실행하는 결정적 비례 배분." },
    // L6 Advanced scheduling
    { term:"Cache affinity", ko:"캐시 친화성", lec:6, aliases:["cache affinity","affinity"], def:"한 작업을 같은 CPU에서 계속 실행하면 캐시가 데워져 성능이 좋아지는 성질. 멀티프로세서 스케줄링의 고려 요소." },
    { term:"SQMS", ko:"단일 큐 스케줄링", lec:6, aliases:["SQMS","single queue"], def:"모든 CPU가 하나의 공유 큐를 사용. 구현은 쉽지만 락 경합·캐시 친화성 저하 문제." },
    { term:"MQMS", ko:"다중 큐 스케줄링", lec:6, aliases:["MQMS","multi-queue"], def:"CPU마다 별도 큐. 확장성·친화성은 좋지만 부하 불균형(load imbalance)을 migration으로 해결해야 함." },
    { term:"Load balancing", ko:"부하 분산", lec:6, aliases:["load balancing","load imbalance","migration"], def:"CPU 간 작업량 불균형을 작업 이주(migration)로 맞추는 것." },
    // L7 Virtual memory / relocation
    { term:"Virtual address", ko:"가상 주소", lec:7, aliases:["virtual address","VA"], def:"프로그램이 사용하는 주소. MMU가 물리 주소로 변환한다." },
    { term:"Physical address", ko:"물리 주소", lec:7, aliases:["physical address","PA"], def:"실제 메모리(RAM)의 주소. 가상 주소가 변환되어 도달하는 곳." },
    { term:"Dynamic relocation", ko:"동적 재배치", lec:7, aliases:["dynamic relocation","base and bounds","base/bound"], def:"base 레지스터를 더해 가상→물리 변환, bound로 범위를 검사하는 하드웨어 기반 재배치 기법." },
    { term:"MMU", ko:"메모리 관리 장치", lec:7, aliases:["MMU","memory-management unit","memory management unit"], def:"CPU 내에서 가상 주소를 물리 주소로 변환하는 하드웨어." },
    // L8 Segmentation
    { term:"Segmentation", ko:"세그먼테이션", lec:8, aliases:["segmentation","segment"], def:"주소 공간을 코드/힙/스택 등 가변 크기 세그먼트로 나눠 각자 base/bound로 재배치. 외부 단편화 발생." },
    { term:"Internal fragmentation", ko:"내부 단편화", lec:8, aliases:["internal fragmentation"], def:"할당 단위가 요청보다 커서 할당 블록 ‘내부’에 낭비가 생기는 것(예: 페이징·고정 분할)." },
    { term:"External fragmentation", ko:"외부 단편화", lec:8, aliases:["external fragmentation"], def:"빈 공간이 작은 조각으로 흩어져 총량은 충분해도 연속 할당이 안 되는 것(가변 분할·세그먼테이션)." },
    { term:"Compaction", ko:"압축", lec:8, aliases:["compaction"], def:"흩어진 할당 영역을 한쪽으로 모아 외부 단편화를 줄이는 비싼 연산." },
    // L9 Free space
    { term:"Free list", ko:"빈 공간 리스트", lec:9, aliases:["free list"], def:"할당기가 사용 가능한 빈 메모리 청크를 관리하는 연결 리스트." },
    { term:"Splitting", ko:"분할", lec:9, aliases:["splitting"], def:"요청보다 큰 빈 청크를 잘라 일부만 할당하고 나머지를 free list에 남기는 것." },
    { term:"Coalescing", ko:"병합", lec:9, aliases:["coalescing","coalesce"], def:"인접한 빈 청크들을 하나로 합쳐 더 큰 할당을 가능하게 하는 것." },
    { term:"Best fit", ko:"최적 적합", lec:9, aliases:["best fit","best-fit"], def:"요청을 만족하는 빈 청크 중 가장 작은 것을 선택. 낭비는 적지만 탐색 비용↑, 작은 조각 양산." },
    { term:"Worst fit", ko:"최악 적합", lec:9, aliases:["worst fit","worst-fit"], def:"가장 큰 빈 청크를 선택해 잘라 씀. 보통 성능이 나쁨." },
    { term:"First fit", ko:"최초 적합", lec:9, aliases:["first fit","first-fit","next fit","next-fit"], def:"앞에서부터 처음 맞는 청크를 선택(빠름). next fit은 직전 위치부터 탐색." },
    { term:"Buddy allocation", ko:"버디 할당", lec:9, aliases:["buddy allocation","buddy"], def:"메모리를 2의 거듭제곱 크기로 반씩 쪼개 할당하고, 해제 시 짝(buddy)과 병합하는 방식." },
    // L10 Paging
    { term:"Paging", ko:"페이징", lec:10, aliases:["paging"], def:"주소 공간을 고정 크기 page로, 물리 메모리를 frame으로 나눠 page table로 사상. 외부 단편화 없음." },
    { term:"Page table", ko:"페이지 테이블", lec:10, aliases:["page table","PT"], def:"가상 페이지 번호(VPN)를 물리 프레임 번호(PFN)로 사상하는 프로세스별 자료구조." },
    { term:"VPN", ko:"가상 페이지 번호", lec:10, aliases:["VPN","virtual page number"], def:"가상 주소의 상위 비트. 페이지 테이블의 인덱스로 쓰인다." },
    { term:"Offset", ko:"오프셋", lec:10, aliases:["offset"], def:"주소의 하위 비트. 페이지(또는 세그먼트) 내부 위치를 가리키며 변환 후에도 그대로 유지." },
    { term:"PFN", ko:"물리 프레임 번호", lec:10, aliases:["PFN","physical frame number","page frame number"], def:"물리 메모리의 프레임 번호. PTE에 저장되어 변환 결과로 사용." },
    { term:"PTE", ko:"페이지 테이블 항목", lec:10, aliases:["PTE","page table entry"], def:"페이지 테이블의 한 항목. PFN과 valid·protection·present·dirty 등 비트를 담는다." },
    { term:"Valid bit", ko:"유효 비트", lec:10, aliases:["valid bit"], def:"해당 PTE/TLB 항목이 유효한 변환을 담고 있는지 표시. 미사용 영역 접근 시 fault." },
    { term:"Present bit", ko:"존재 비트", lec:13, aliases:["present bit"], def:"페이지가 물리 메모리에 있는지(1) 디스크로 swap out 되었는지(0) 표시. 0이면 page fault." },
    { term:"Protection bits", ko:"보호 비트", lec:10, aliases:["protection bits","protection bit"], def:"페이지의 읽기/쓰기/실행 권한. 위반 시 protection fault." },
    // L11 TLB
    { term:"TLB", ko:"변환 색인 버퍼", lec:11, aliases:["TLB","translation lookaside buffer"], def:"MMU 안의 가상→물리 변환 하드웨어 캐시. hit이면 페이지 테이블 접근 없이 변환해 속도를 크게 높인다." },
    { term:"Locality", ko:"지역성", lec:11, aliases:["locality","temporal locality","spatial locality"], def:"최근 접근(시간 지역성)·근처 접근(공간 지역성) 경향. TLB·캐시가 효과를 내는 근거." },
    { term:"ASID", ko:"주소 공간 식별자", lec:11, aliases:["ASID","address space identifier"], def:"TLB 항목이 어느 프로세스 것인지 구분하는 필드. 문맥 교환 시 flush 없이 공존 가능하게 함." },
    { term:"Fully associative", ko:"완전 연관", lec:11, aliases:["fully associative","fully-associative"], def:"캐시의 항목을 위치 제약 없이 어디든 둘 수 있어 모든 항목을 병렬 검색하는 구성. TLB가 흔히 사용." },
    { term:"LRU", ko:"최근 최소 사용", lec:11, aliases:["LRU","least recently used"], def:"가장 오래 사용되지 않은 항목을 내보내는 교체 정책. 시간 지역성을 활용." },
    // L12 Smaller tables
    { term:"Multi-level page table", ko:"다단계 페이지 테이블", lec:12, aliases:["multi-level page table","multilevel page table"], def:"페이지 테이블을 페이지 단위로 쪼개고 page directory로 가리켜, 미사용 영역의 테이블을 없애 메모리를 절약." },
    { term:"Page directory", ko:"페이지 디렉터리", lec:12, aliases:["page directory","PDE","page directory entry","PD"], def:"다단계 페이지 테이블의 상위 레벨. 각 PDE가 하위 페이지 테이블의 유효성과 위치를 가리킨다." },
    { term:"Inverted page table", ko:"역 페이지 테이블", lec:12, aliases:["inverted page table"], def:"물리 프레임마다 한 항목을 두어 ‘어느 프로세스의 어느 페이지가 들었는지’ 기록. 전체 메모리에 하나만 둠." },
    // L13 Swapping
    { term:"Swap space", ko:"스왑 공간", lec:13, aliases:["swap space"], def:"물리 메모리에서 쫓겨난 페이지를 보관하는 디스크 영역. 메모리를 실제보다 크게 보이게 함." },
    { term:"Page fault", ko:"페이지 폴트", lec:13, aliases:["page fault"], def:"접근한 페이지가 메모리에 없을 때(present=0) 발생하는 예외. OS가 디스크에서 가져온다." },
    { term:"Page replacement", ko:"페이지 교체", lec:13, aliases:["page replacement","replacement policy"], def:"메모리가 꽉 찼을 때 어떤 페이지를 내보낼지(evict) 결정하는 정책(OPT/FIFO/LRU/Clock 등)." },
    { term:"OPT", ko:"최적 교체", lec:13, aliases:["OPT","optimal replacement","Belady"], def:"앞으로 가장 늦게 쓰일 페이지를 내보내는 이론상 최적 정책. 미래를 알아야 하므로 비교 기준으로만 사용." },
    { term:"Belady's anomaly", ko:"벨라디의 역설", lec:13, aliases:["Belady's anomaly","Belady anomaly"], def:"FIFO에서 프레임 수를 늘렸는데 page fault가 오히려 늘어나는 현상." },
    { term:"Clock algorithm", ko:"클럭 알고리즘", lec:13, aliases:["clock algorithm","second chance"], def:"use(reference) 비트를 이용해 LRU를 근사하는 교체 정책. 바늘을 돌리며 use=0인 페이지를 교체." },
    { term:"Dirty bit", ko:"더티 비트", lec:13, aliases:["dirty bit"], def:"페이지가 수정되었는지 표시. dirty면 evict 시 디스크에 써야 하고, 아니면 그냥 버릴 수 있음." },
    { term:"Thrashing", ko:"스래싱", lec:13, aliases:["thrashing"], def:"메모리가 부족해 끊임없이 page fault·swap만 일어나 실제 일이 진행되지 않는 상태." },
    { term:"Demand paging", ko:"요구 페이징", lec:13, aliases:["demand paging"], def:"페이지를 미리 올리지 않고 실제로 접근(요구)될 때 메모리로 가져오는 방식." },
    { term:"AMAT", ko:"평균 메모리 접근 시간", lec:13, aliases:["AMAT","average memory access time"], def:"(hit 비율×메모리 접근) + (miss 비율×디스크 접근). 페이징 성능을 추정하는 식." },
    // L14 I/O
    { term:"Polling", ko:"폴링", lec:14, aliases:["polling"], def:"CPU가 장치 상태를 반복해서 확인하는 방식. 단순하지만 대기 동안 CPU를 낭비." },
    { term:"Interrupt", ko:"인터럽트", lec:14, aliases:["interrupt"], def:"장치가 작업 완료를 CPU에 알리는 신호. 그동안 CPU는 다른 일을 할 수 있어 효율적." },
    { term:"PIO", ko:"프로그램 입출력", lec:14, aliases:["PIO","programmed I/O"], def:"CPU가 직접 데이터를 장치로/에서 옮기는 방식. 큰 전송에서 CPU를 많이 소모." },
    { term:"DMA", ko:"직접 메모리 접근", lec:14, aliases:["DMA","direct memory access"], def:"전용 컨트롤러가 CPU 대신 메모리↔장치 데이터를 옮겨, CPU는 다른 일을 할 수 있게 하는 기법." },
    { term:"Device driver", ko:"장치 드라이버", lec:14, aliases:["device driver","driver"], def:"특정 장치의 세부사항을 추상화해 OS가 표준 인터페이스로 다루게 해주는 코드." },
    { term:"Disk scheduling", ko:"디스크 스케줄링", lec:14, aliases:["disk scheduling","SSTF","SCAN","elevator"], def:"디스크 요청 순서를 재배열해 seek 시간을 줄이는 정책(SSTF, SCAN/elevator 등)." },
    { term:"FTL", ko:"플래시 변환 계층", lec:14, aliases:["FTL","flash translation layer"], def:"SSD에서 논리 블록을 물리 플래시 페이지로 사상하고 wear leveling·GC를 수행하는 계층." },
    // L15 Files & directories
    { term:"inode", ko:"아이노드", lec:15, aliases:["inode","i-node"], def:"파일 하나의 메타데이터(크기·권한·블록 포인터 등)를 담는 자료구조. 파일을 식별하는 번호(inumber)를 가짐." },
    { term:"File descriptor", ko:"파일 디스크립터", lec:15, aliases:["file descriptor","fd"], def:"프로세스가 연 파일을 가리키는 정수 핸들. open이 반환하고 read/write에 사용." },
    { term:"Open file table", ko:"열린 파일 테이블", lec:15, aliases:["open file table"], def:"열린 파일의 현재 오프셋·참조 등을 추적하는 테이블. fd가 이 항목을 가리킨다." },
    { term:"Hard link", ko:"하드 링크", lec:15, aliases:["hard link"], def:"같은 inode를 가리키는 또 다른 이름. reference count가 0이 되어야 실제 삭제됨." },
    { term:"Symbolic link", ko:"심볼릭 링크", lec:15, aliases:["symbolic link","symlink","soft link"], def:"대상 경로 문자열을 담은 별도 파일. 대상이 사라지면 dangling 된다(하드 링크와 차이)." },
    { term:"Reference count", ko:"참조 수", lec:15, aliases:["reference count","link count"], def:"한 inode를 가리키는 하드 링크 수. unlink로 0이 되면 inode·데이터 블록을 해제." },
    // L16 FS implementation
    { term:"Superblock", ko:"슈퍼블록", lec:16, aliases:["superblock"], def:"파일 시스템 전체의 메타데이터(inode·블록 개수, 시작 위치 등)를 담는 블록." },
    { term:"Bitmap", ko:"비트맵", lec:16, aliases:["bitmap","data bitmap","inode bitmap"], def:"각 inode/데이터 블록의 사용 여부를 비트로 표시해 빈 자원을 추적하는 구조." },
    { term:"Indirect pointer", ko:"간접 포인터", lec:16, aliases:["indirect pointer","direct pointer","multi-level index"], def:"inode가 데이터 블록을 가리키는 방식. direct는 직접, indirect는 포인터 블록을 거쳐 큰 파일을 표현." },
    { term:"Path lookup", ko:"경로 탐색", lec:16, aliases:["path lookup","pathname resolution"], def:"경로를 루트부터 한 디렉터리씩 따라가며 inode를 찾는 과정." },
    { term:"Write buffering", ko:"쓰기 버퍼링", lec:16, aliases:["write buffering"], def:"쓰기를 잠시 메모리에 모았다가 한꺼번에 디스크에 반영해 성능을 높이는 것(내구성과 trade-off)." },
    // L17 Threads
    { term:"Thread", ko:"스레드", lec:17, aliases:["thread"], def:"한 프로세스 안에서 주소 공간을 공유하며 독립적으로 실행되는 흐름. 각자 스택·레지스터를 가짐." },
    { term:"Race condition", ko:"경쟁 상태", lec:17, aliases:["race condition","data race"], def:"여러 스레드가 공유 데이터를 동시에 접근·수정해 실행 순서에 따라 결과가 달라지는 버그." },
    { term:"Critical section", ko:"임계 영역", lec:17, aliases:["critical section"], def:"공유 자원에 접근하는 코드 구간. 한 번에 한 스레드만 들어가야 한다(상호 배제)." },
    { term:"Mutual exclusion", ko:"상호 배제", lec:17, aliases:["mutual exclusion"], def:"한 임계 영역에 동시에 하나의 스레드만 진입하도록 보장하는 성질." },
    { term:"Atomic", ko:"원자성", lec:17, aliases:["atomic","atomicity"], def:"중간에 끼어들 수 없이 ‘전부 아니면 전무’로 수행되는 성질. 동기화의 기본 단위." },
    // L18 Locks
    { term:"Lock", ko:"락", lec:18, aliases:["lock","mutex"], def:"임계 영역을 한 스레드만 들어가게 보호하는 동기화 도구. acquire/release로 사용." },
    { term:"Spinlock", ko:"스핀락", lec:18, aliases:["spinlock","spin lock","spin"], def:"락을 얻을 때까지 CPU를 돌며(spin) 계속 시도하는 락. 짧은 임계 영역엔 좋지만 길면 낭비." },
    { term:"Test-and-set", ko:"테스트 앤 셋", lec:18, aliases:["test-and-set","test and set","TAS"], def:"값을 읽고 동시에 새 값으로 바꾸는 원자적 하드웨어 명령. 스핀락 구현에 사용." },
    { term:"Compare-and-swap", ko:"비교 후 교환", lec:18, aliases:["compare-and-swap","compare and swap","CAS"], def:"기대값과 같을 때만 새 값으로 바꾸는 원자적 명령. 다양한 lock-free 구조의 기반." },
    { term:"Fetch-and-add", ko:"페치 앤 애드", lec:18, aliases:["fetch-and-add","fetch and add"], def:"값을 읽고 동시에 증가시키는 원자적 명령. ticket lock 구현에 사용." },
    { term:"Ticket lock", ko:"티켓 락", lec:18, aliases:["ticket lock"], def:"fetch-and-add로 번호표를 받아 순서대로 입장시키는 락. 공정성(FIFO)을 보장." },
    { term:"Futex", ko:"퓨텍스", lec:18, aliases:["futex"], def:"빠른 사용자 공간 락. 경합이 없으면 커널에 들어가지 않고, 경합 시에만 커널에서 대기/깨움." },
    // L19 Condition variables
    { term:"Condition variable", ko:"조건 변수", lec:19, aliases:["condition variable","CV"], def:"어떤 조건이 될 때까지 스레드를 재우고(wait), 조건이 충족되면 깨우는(signal) 동기화 도구." },
    { term:"Producer/consumer", ko:"생산자-소비자", lec:19, aliases:["producer/consumer","producer-consumer","bounded buffer"], def:"유한 버퍼를 두고 생산자는 채우고 소비자는 비우는 고전 동기화 문제." },
    { term:"Mesa semantics", ko:"메사 시맨틱스", lec:19, aliases:["Mesa semantics","Hoare semantics"], def:"signal 받은 스레드가 즉시 실행되지 않아, 깨어난 뒤 조건을 if가 아닌 while로 ‘다시 검사’해야 하는 방식(대부분의 시스템)." },
    // L20 Semaphores
    { term:"Semaphore", ko:"세마포어", lec:20, aliases:["semaphore"], def:"정수 값과 대기 큐를 가진 동기화 도구. wait(P)로 감소·대기, post(V)로 증가·깨움. 락·순서·카운팅 모두 표현." },
    { term:"Binary semaphore", ko:"이진 세마포어", lec:20, aliases:["binary semaphore"], def:"값이 0/1인 세마포어. 초기값 1이면 락(mutex)처럼 동작." },
    { term:"Counting semaphore", ko:"카운팅 세마포어", lec:20, aliases:["counting semaphore"], def:"여러 개의 자원 개수를 세는 세마포어. 음수면 그 절댓값만큼 대기 중인 스레드 수." },
    { term:"Reader-writer lock", ko:"읽기-쓰기 락", lec:20, aliases:["reader-writer lock","reader/writer lock"], def:"여러 reader는 동시 허용, writer는 단독 접근만 허용하는 락." },
    { term:"Dining philosophers", ko:"식사하는 철학자", lec:20, aliases:["dining philosophers"], def:"포크(자원)를 공유하는 철학자들의 고전 문제. 모두 같은 순서로 집으면 deadlock. 한 명만 순서를 바꾸면 해결." },
    // L21 Concurrency bugs
    { term:"Atomicity violation", ko:"원자성 위반", lec:21, aliases:["atomicity violation"], def:"원자적이어야 할 연속 접근 사이에 다른 스레드가 끼어들어 생기는 비-교착 동시성 버그." },
    { term:"Order violation", ko:"순서 위반", lec:21, aliases:["order violation"], def:"두 접근의 기대 순서가 항상 지켜지지 않아 생기는 비-교착 동시성 버그." },
    { term:"Deadlock", ko:"교착 상태", lec:21, aliases:["deadlock"], def:"여러 스레드가 서로가 가진 자원을 기다리며 영원히 진행하지 못하는 상태. 4조건이 모두 성립할 때 발생." },
    { term:"Circular wait", ko:"순환 대기", lec:21, aliases:["circular wait","hold-and-wait","hold and wait","no preemption"], def:"자원 대기 그래프에 사이클이 생기는 교착 4조건 중 하나. 자원에 전순서를 부여하면 깨뜨릴 수 있음." },
    { term:"Banker's algorithm", ko:"은행원 알고리즘", lec:21, aliases:["Banker's algorithm","banker algorithm"], def:"자원 할당 전에 ‘안전 상태(safe state)’가 유지되는지 검사해 교착을 회피(avoidance)하는 알고리즘." },
    { term:"Livelock", ko:"라이브락", lec:21, aliases:["livelock"], def:"교착은 아니지만 스레드들이 서로 양보만 반복하며 실제 진전이 없는 상태." },
    // ── Abbreviations / acronyms (약어) ──
    { term:"CPU", ko:"중앙처리장치", lec:1, aliases:["CPU"], def:"Central Processing Unit. 명령을 실행하는 중앙처리장치. OS가 시분할로 가상화하는 핵심 자원." },
    { term:"I/O", ko:"입출력", lec:14, aliases:["I/O"], def:"Input/Output. CPU·메모리와 외부 장치(디스크·네트워크 등) 사이의 데이터 입출력." },
    { term:"API", ko:"응용 프로그램 인터페이스", lec:1, aliases:["API"], def:"Application Programming Interface. 라이브러리·OS가 제공하는 함수 인터페이스. 내부적으로 시스템 콜을 호출하기도 함." },
    { term:"PID", ko:"프로세스 식별자", lec:2, aliases:["PID"], def:"Process Identifier. 각 프로세스를 식별하는 고유 번호. fork()가 부모에게 자식의 PID를 반환." },
    { term:"PC", ko:"프로그램 카운터", lec:3, aliases:["PC"], def:"Program Counter. 다음에 실행할 명령의 주소를 담는 레지스터. 문맥 교환·트랩 시 저장·복원된다." },
    { term:"SP", ko:"스택 포인터", lec:17, aliases:["SP"], def:"Stack Pointer. 현재 스택의 top을 가리키는 레지스터. 스레드마다 별도의 스택·SP를 가진다." },
    { term:"SCI", ko:"시스템 콜 인터페이스", lec:1, aliases:["SCI"], def:"System Call Interface. 사용자 프로그램이 커널 기능을 호출하는 진입 계층(시스템 콜의 모음)." },
    { term:"RISC", ko:"축소 명령어 집합", lec:11, aliases:["RISC"], def:"Reduced Instruction Set Computer. 단순·고정 길이 명령어 구조. TLB miss를 소프트웨어(OS)가 처리(software-managed TLB)." },
    { term:"CISC", ko:"복합 명령어 집합", lec:11, aliases:["CISC"], def:"Complex Instruction Set Computer. 복잡·다양한 명령어 구조. TLB miss를 하드웨어가 처리(hardware-managed TLB)." },
    { term:"PTBR", ko:"페이지 테이블 베이스 레지스터", lec:10, aliases:["PTBR"], def:"Page Table Base Register. 현재 프로세스 페이지 테이블의 물리 시작 주소를 담는 레지스터. PTE 위치 계산에 사용." },
    { term:"RM", ko:"레이트 모노토닉", lec:6, aliases:["RM"], def:"Rate Monotonic. 주기가 짧은(빈번한) 작업에 더 높은 우선순위를 주는 정적 실시간 스케줄링." },
    { term:"EDF", ko:"최소 마감 우선", lec:6, aliases:["EDF"], def:"Earliest Deadline First. 마감이 가장 임박한 작업을 먼저 실행하는 동적 실시간 스케줄링." },
    { term:"FAT", ko:"파일 할당 테이블", lec:16, aliases:["FAT"], def:"File Allocation Table. 각 블록이 다음 블록 번호를 가리키게 표로 관리해 파일을 연결 리스트처럼 잇는 방식." },
    { term:"VSFS", ko:"매우 단순한 파일 시스템", lec:16, aliases:["VSFS"], def:"Very Simple File System. OSTEP의 교육용 파일 시스템(슈퍼블록·비트맵·inode 테이블·데이터 영역 구조)." },
    { term:"HDD", ko:"하드 디스크", lec:14, aliases:["HDD"], def:"Hard Disk Drive. 회전 플래터+헤드 기반 저장장치. 접근 시간 = seek + 회전 지연 + 전송 시간." },
    { term:"SSD", ko:"솔리드 스테이트 드라이브", lec:14, aliases:["SSD"], def:"Solid State Drive. 플래시 메모리 기반 저장장치. 기계적 이동이 없어 임의 접근이 빠름(FTL 사용)." },
    { term:"DRAM", ko:"동적 램", lec:14, aliases:["DRAM"], def:"Dynamic Random-Access Memory. 주기적 refresh가 필요한 휘발성 메인 메모리." },
    { term:"NAND", ko:"낸드 플래시", lec:14, aliases:["NAND"], def:"NAND Flash. SSD의 저장 매체. 페이지 단위 읽기/쓰기, 블록 단위 삭제(쓰기 전 erase 필요)." },
    { term:"POSIX", ko:"포직스 표준", lec:17, aliases:["POSIX"], def:"Portable Operating System Interface. UNIX 계열 OS의 표준 인터페이스(pthread, open/read/write 등)." },
    { term:"IOPS", ko:"초당 입출력 연산 수", lec:14, aliases:["IOPS"], def:"I/O Operations Per Second. 초당 처리하는 I/O 연산 수. 저장장치 성능 지표." },
    { term:"RPM", ko:"분당 회전수", lec:14, aliases:["RPM"], def:"Revolutions Per Minute. 디스크 플래터의 분당 회전수. 회전 지연(rotational delay)을 좌우." },
    { term:"LL/SC", ko:"로드링크/스토어컨디셔널", lec:18, aliases:["LL/SC"], def:"Load-Linked / Store-Conditional. LL로 읽고, 그동안 값이 안 바뀐 경우에만 SC로 저장하는 원자적 명령 쌍(CAS의 대안)." },
    { term:"CR3", ko:"CR3 제어 레지스터", lec:12, aliases:["CR3"], def:"x86에서 현재 프로세스 페이지 디렉터리의 물리 주소를 담는 제어 레지스터(PTBR 역할)." },
    { term:"PIP", ko:"우선순위 상속 프로토콜", lec:21, aliases:["PIP"], def:"Priority Inheritance Protocol. 우선순위 역전(priority inversion) 완화책 — 락을 쥔 저우선순위 스레드에 일시적으로 높은 우선순위를 물려준다." },
    { term:"SATA", ko:"시리얼 ATA", lec:14, aliases:["SATA"], def:"Serial ATA. 저장장치를 메인보드에 연결하는 직렬 인터페이스 규격." },
    { term:"SCSI", ko:"스카시", lec:14, aliases:["SCSI"], def:"Small Computer System Interface. 저장장치·주변기기 연결 표준 규격." },
    { term:"USB", ko:"범용 직렬 버스", lec:14, aliases:["USB"], def:"Universal Serial Bus. 다양한 주변기기를 연결하는 범용 직렬 버스 규격." },
    { term:"KB", ko:"킬로바이트", lec:10, aliases:["KB"], def:"Kilobyte. 메모리 문맥에서 2^10 = 1,024 바이트." },
    { term:"MB", ko:"메가바이트", lec:10, aliases:["MB"], def:"Megabyte. 2^20 = 1,048,576 바이트." },
    { term:"GB", ko:"기가바이트", lec:14, aliases:["GB"], def:"Gigabyte. 2^30 바이트." },
  ];
  GLOSSARY.forEach(function (g, i) { g.id = "g" + i; });
  window.OS_GLOSSARY = GLOSSARY;

  const LS_DONE = "os-study-done";
  const LS_THEME = "os-study-theme";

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
    "01-intro": "운영체제란 무엇인가 — 가상화·동시성·영속성의 세 축, 자원 관리자/가상 머신 관점.",
    "02-processes": "실행 중인 프로그램 = 프로세스. 상태(준비/실행/대기), PCB, fork/exec/wait API.",
    "03-lde": "OS가 CPU를 통제하며 프로그램을 직접 실행시키는 법 — 제한된 연산, 시스템 콜/트랩, 타이머 인터럽트, 컨텍스트 스위치.",
    "04-scheduling": "스케줄링 지표(turnaround·response)와 FIFO/SJF/STCF/RR의 트레이드오프.",
    "05-mlfq": "과거 행동으로 우선순위를 조정하는 MLFQ, 그리고 추첨/스트라이드 비례 배분 스케줄링.",
    "06-advanced-scheduling": "멀티프로세서 스케줄링 — 캐시 친화성, 단일 큐(SQMS) vs 다중 큐(MQMS), 부하 분산.",
    "07-virtual-memory": "주소 공간 추상화 — 가상 주소 vs 물리 주소, 동적 재배치(base/bound), MMU.",
    "08-segmentation": "주소 공간을 코드/힙/스택 세그먼트로 분할 재배치 — 보호·공유·외부 단편화.",
    "09-free-space": "가변 크기 빈 공간 관리 — splitting/coalescing, free list, best/worst/first/next fit, buddy.",
    "10-paging-intro": "주소 공간을 고정 크기 페이지로 — 페이지 테이블, VPN/offset, PTE와 비트들, 느림 문제(→11강 TLB).",
    "11-tlb": "페이지 테이블 접근이 느린 문제를 하드웨어 캐시로 해결. hit/miss, 지역성, 컨텍스트 스위치 문제와 해결책.",
    "12-paging-smaller-tables": "선형 페이지 테이블의 메모리 낭비를 줄이는 법 — 큰 페이지, 세그먼트 결합, 멀티레벨 페이지 테이블.",
    "13-swapping": "물리 메모리보다 큰 주소 공간 — 스왑 공간, page fault 처리, FIFO·LRU·클럭 등 교체 정책.",
    "14-io-devices": "장치와 통신하는 법 — polling vs interrupt, PIO vs DMA, 디바이스 드라이버 추상화.",
    "15-file-systems": "파일·디렉터리의 인터페이스 — 파일 디스크립터, read/write, link/unlink, inode 개념.",
    "16-fs-implementation": "디스크 위에 파일 시스템을 올리는 법 — inode, 데이터 블록, 비트맵, 디렉터리, 경로 탐색.",
    "17-threads": "동시성의 시작 — 스레드, 공유 주소 공간, race condition, critical section의 필요성.",
    "18-locks": "상호 배제 구현 — test-and-set, CAS, ticket lock, 스핀 vs 슬립, 공정성과 성능.",
    "19-condition-variables": "조건을 기다리는 법 — wait/signal, 생산자-소비자, while로 검사하는 이유.",
    "20-semaphores": "범용 동기화 도구 — 카운팅·바이너리 세마포어, 락·CV를 세마포어로 구현.",
    "21-concurrency-problems": "실전 버그 — atomicity/order violation 같은 비-교착 버그와 deadlock의 4조건·예방.",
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
