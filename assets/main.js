// 도시 스카이라인 생성, 이미지 확대 보기, 모바일 화면 맞춤
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // skyline drawn like a pencil sketch: overshooting outlines, a few pale washes, sparse window strokes
  const el = (g, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); g.appendChild(e); return e; };
  const build = (id, base, minH, maxH, wMin, wMax, ink, inkW, washes, washP, winP) => {
    const g = document.getElementById(id);
    if (!g) return;
    let x = -20;
    while (x < 1460) {
      const w = wMin + rnd() * (wMax - wMin);
      const h = minH + rnd() * (maxH - minH);
      const top = base - h;
      if (rnd() < washP) el(g, 'rect', { x: (x + 2 + rnd() * 4).toFixed(1), y: (top + 3 + rnd() * 5).toFixed(1), width: (w - 4).toFixed(1), height: (h + 40).toFixed(1), fill: washes[Math.floor(rnd() * washes.length)], opacity: (0.35 + rnd() * 0.3).toFixed(2) });
      const o = () => 2 + rnd() * 5;          // pencil overshoot past each corner
      const d = `M${(x - o()).toFixed(1)},${top.toFixed(1)} L${(x + w + o()).toFixed(1)},${(top + rnd() * 1.5).toFixed(1)}`
        + ` M${x.toFixed(1)},${(top - o()).toFixed(1)} L${(x + rnd()).toFixed(1)},${(base + 30).toFixed(1)}`
        + ` M${(x + w).toFixed(1)},${(top - o()).toFixed(1)} L${(x + w - rnd()).toFixed(1)},${(base + 30).toFixed(1)}`;
      el(g, 'path', { d, fill: 'none', stroke: ink, 'stroke-width': inkW, 'stroke-linecap': 'round' });
      let win = '';
      for (let wy = top + 14; wy < base - 12; wy += 18) {
        for (let wx = x + 9; wx < x + w - 10; wx += 15) {
          if (rnd() < winP) win += ` M${wx.toFixed(1)},${wy.toFixed(1)} l6,0 M${wx.toFixed(1)},${(wy + 4).toFixed(1)} l${(3 + rnd() * 3).toFixed(1)},0`;
        }
      }
      if (win) el(g, 'path', { d: win, fill: 'none', stroke: ink, 'stroke-width': inkW * 0.7, opacity: 0.7 });
      x += w + 6 + rnd() * 18;
    }
  };
  build('skyline-far', 600, 120, 280, 50, 110, '#a9b0b6', 1, ['#d3dbe0', '#dfe3df'], 0.45, 0.10);
  build('skyline-near', 632, 60, 160, 60, 130, '#6e6a64', 1.3, ['#cfd9dc', '#e6dcc4', '#d9e2d1'], 0.6, 0.12);

  // fit the city scene on narrow screens: show the whole street instead of a slice
  const scenes = document.querySelectorAll('.city-scene');
  const fit = () => {
    const narrow = innerWidth < 760;
    scenes.forEach(s => { s.setAttribute('preserveAspectRatio', narrow ? 'xMidYMax meet' : 'xMidYMax slice'); s.setAttribute('viewBox', narrow ? '560 150 880 570' : '0 0 1440 720'); });
    document.querySelectorAll('#moon, .b-moon').forEach(m => { m.style.display = narrow ? 'none' : ''; });
  };
  fit(); addEventListener('resize', fit);

  // reduced motion: stop the walker
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scenes.forEach(s => { try { s.pauseAnimations(); } catch (e) {} });
  }


  // 걷는 사람: 마트에서 장바구니 → 갈림길에서 FlatMap 확인 → 돌아가도 완만한 길로 → TriPlanner에서 캐리어
  const walker = document.getElementById('walker');
  if (walker) {
    const $ = id => document.getElementById(id);
    const basket = $('basket'), suit = $('suitcase'), head = $('walker-head'), armL = $('walker-arm-l');
    const legs = walker.querySelector('.legs');
    const doorMart = $('door-mart'), doorAgency = $('door-agency');
    const phone = $('phone'), pop = $('phone-pop'), gentle = $('road-gentle');
    const BASE = 640, TOP = 384, SPEED = 95, SIZE = 1.35, FORK = 900;
    const gentleLen = gentle ? gentle.getTotalLength() : 0;
    const plan = [
      { t: 'walk', to: 740 }, { t: 'enter', door: doorMart }, { t: 'wait', ms: 1300, give: basket }, { t: 'exit', door: doorMart },
      { t: 'walk', to: FORK }, { t: 'think', ms: 3400 },
      { t: 'path' }, { t: 'enter', door: doorAgency }, { t: 'wait', ms: 1500, give: suit }, { t: 'exit', door: doorAgency },
      { t: 'walk', to: 1530, y: TOP }, { t: 'wait', ms: 1400, reset: true }
    ];
    const pose = { head: 0, arm: 'M0,-20 L-6,-13' };
    let x = -30, y = BASE, face = 1;
    const draw = (k, scale = 1, op = 1, lift = 0, lean = 0) => {
      walker.setAttribute('transform', `translate(${x.toFixed(1)},${(y - lift).toFixed(1)}) rotate(${lean.toFixed(1)}) scale(${(face * scale * SIZE).toFixed(3)},${(scale * SIZE).toFixed(3)})`);
      walker.setAttribute('opacity', op.toFixed(2));
      legs.setAttribute('d', `M0,-10 L${(-5 * k).toFixed(1)},-1 M0,-10 L${(5 * k).toFixed(1)},-1`);
      head.setAttribute('transform', `rotate(${pose.head.toFixed(1)} 0 -26)`);
      armL.setAttribute('d', pose.arm);
    };
    const neutral = () => { pose.head = 0; pose.arm = 'M0,-20 L-6,-13'; };
    const reset = () => { [basket, suit, phone, pop].forEach(e => e.setAttribute('opacity', 0)); neutral(); };
    const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !gentle) {
      basket.setAttribute('opacity', 1); x = FORK; y = BASE; draw(0.6);
    } else {
      let step = 0, t0 = performance.now(), fromX = x, fromY = y;
      reset();
      const next = now => {
        step++; t0 = now; fromX = x; fromY = y; neutral(); face = 1; [phone, pop].forEach(e => e.setAttribute('opacity', 0));
        if (step >= plan.length) { step = 0; x = fromX = -30; y = fromY = BASE; reset(); }
      };
      const tick = now => {
        const s = plan[step], el = now - t0;
        if (s.t === 'walk') {
          const ty = s.y ?? fromY;
          const dist = Math.hypot(s.to - fromX, ty - fromY), dur = dist / SPEED * 1000, p = Math.min(el / dur, 1);
          x = fromX + (s.to - fromX) * p; y = fromY + (ty - fromY) * p; face = s.to >= fromX ? 1 : -1;
          draw(Math.sin(now / 130));
          if (p >= 1) next(now);
        } else if (s.t === 'path') {            // 지그재그 완만한 길을 따라 올라간다
          const dur = gentleLen / (SPEED * 0.8) * 1000, p = Math.min(el / dur, 1), L = gentleLen * p;
          const pt = gentle.getPointAtLength(L), ahead = gentle.getPointAtLength(Math.min(gentleLen, L + 3));
          const dx = ahead.x - pt.x, dy = ahead.y - pt.y;
          if (Math.abs(dx) > 0.2) face = dx >= 0 ? 1 : -1;
          x = pt.x; y = pt.y + 2;
          const lean = Math.max(0, Math.min(10, Math.atan2(-dy, Math.abs(dx) + 0.001) * 57.3 * 0.3)) * face;
          draw(Math.sin(now / 150), 1, 1, 0, lean);
          if (p >= 1) next(now);
        } else if (s.t === 'think') {           // 갈림길에서 FlatMap으로 두 길을 비교한다
          pop.setAttribute('transform', `translate(${(x + 12).toFixed(1)},${(y - 40).toFixed(1)})`);
          const p = Math.min(ease(el / 400), ease((s.ms - el) / 400));
          pose.arm = p > 0.05 ? 'M0,-20 L5,-23 L8,-26' : 'M0,-20 L-6,-13';
          pose.head = el < 500 ? -18 * ease(el / 300) : 12 * p + (p > 0.9 ? 1.5 * Math.sin(el / 300) : 0);
          phone.setAttribute('opacity', p.toFixed(2));
          pop.setAttribute('opacity', Math.max(0, Math.min(1, (el - 450) / 250, (s.ms - 350 - el) / 250)).toFixed(2));
          draw(0.6);
          if (el >= s.ms) next(now);
        } else if (s.t === 'enter' || s.t === 'exit') {
          const p = Math.min(el / 700, 1), q = s.t === 'enter' ? p : 1 - p;
          s.door.setAttribute('opacity', (0.55 * Math.sin(Math.PI * p)).toFixed(2));
          draw(0.6, 1 - 0.25 * q, 1 - q, 16 * q);
          if (p >= 1) { s.door.setAttribute('opacity', 0); next(now); }
        } else {
          if (s.give && el < 30) s.give.setAttribute('opacity', 1);
          draw(0.6, 0.75, 0, 0);
          if (el >= s.ms) next(now);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  // 설계 문서: 마우스를 올리면 크게 미리보기, 누르면 설명 창
  const DOCS = {
    'jsp-uc': { kind: '중고모아 · 유스케이스 다이어그램', title: '누가 무엇을 할 수 있는가', html: `
      <p>왼쪽의 <b>사용자</b>(모든 역할)에서 비회원·회원·관리자가 갈라지고, 역할마다 색이 다른 기능을 씁니다. 남색은 누구나 쓰는 공통 기능, 점선 타원은 시스템 안에서 따라 실행되는 기능입니다.</p>
      <ul>
        <li><b>비회원</b>: 회원가입, 로그인 · <b>공통</b>: 상품 검색·조회, 공지·FAQ 조회</li>
        <li><b>회원</b>: 상품 등록·관리, 찜하기, 거래 요청·진행, 알림 확인, 1:1 문의, 회원 정보 관리·탈퇴</li>
        <li><b>관리자</b>: 회원 경고·정지, 상품 관리·통계 조회, 공지·FAQ·문의 답변</li>
        <li><b>«include»</b>(항상 함께): 회원가입 → 주소 검색, 상품 등록 → 이미지 업로드, 거래 요청 → 알림 생성</li>
        <li><b>«extend»</b>(조건이 맞을 때만): 소셜 로그인 → 로그인, 거래 장소 지도 보기 → 상품 조회</li>
        <li>외부 시스템: 다음 우편번호, 네이버·카카오 로그인, 카카오 지도 API</li>
      </ul>` },
    'jsp-arch': { kind: '중고모아 · 시스템 아키텍처', title: '프레임워크 없이 세운 MVC Model 2', html: `
      <p>요청이 위에서 아래로 <b>사용자 → 요청·권한 → 애플리케이션 → 데이터</b> 층을 지나며 처리됩니다.</p>
      <ul>
        <li><b>요청·권한</b>: Tomcat 11, HttpSession 로그인, 로그인 시 정지 계정 차단, isAdmin 세션으로 관리자 화면 보호</li>
        <li><b>처리 구조</b>: @WebServlet 컨트롤러 4개 → DAO(JDBC) → JSP 51개로 forward</li>
        <li><b>공통 부품</b>: 트랜잭션(commit·rollback), DBManager(JDBC 연결), FileUtil(이미지 업로드), 공통 header·footer</li>
        <li><b>거래 처리</b>: 거래 요청 → 알림 → 수락 → 판매 완료 표시까지 여러 테이블을 바꾸므로 한 트랜잭션으로 묶고, 실패하면 rollback합니다.</li>
        <li><b>데이터·외부</b>: MariaDB 11.8(테이블 10개·외래키 9개), 업로드 폴더, 카카오 지도·로그인, 네이버 로그인, 다음 우편번호</li>
        <li><b>실행환경</b>: 로컬 PC(Windows)에서 Eclipse로 Tomcat 11(Servlet 6.1)에 올려 실행, Java 21, MariaDB 11.8(포트 3308)에 MariaDB Connector/J 3.5.6으로 연결. 따로 배포하지는 않았습니다.</li>
      </ul>` },
    'jsp-erd': { kind: '중고모아 · ERD (전체 테이블)', title: '회원을 중심으로 얽힌 거래 데이터', html: `
      <p>테이블 10개를 한 장에 담았습니다. IE(까마귀발) 표기로, 막대(‖)는 정확히 1, 원과 까마귀발(○&lt;)은 0개 이상, 점선은 비식별 관계입니다.</p>
      <ul>
        <li><b>member</b>가 상품(판매), 거래 요청(구매자·판매자 두 관계), 찜, 알림의 부모입니다.</li>
        <li><b>product</b>는 category에 속하고, 상세 이미지는 productimage로 분리했습니다.</li>
        <li><b>traderequest</b>는 UNIQUE(product_id, buyer_id)로 같은 상품 중복 요청을, <b>wishlist</b>는 UNIQUE(user_id, product_id)로 중복 찜을 막습니다.</li>
        <li>상품을 지울 때는 찜·거래요청·이미지를 먼저 지우는 순서를 트랜잭션으로 묶었습니다.</li>
        <li>고객센터 테이블(inquiry·notice·faq)은 회원 ID만 저장하고 FK 제약은 없습니다.</li>
      </ul>` },
    'fm-uc': { kind: 'FlatMap · 유스케이스 다이어그램', title: '경로를 고르고, 위험을 확인하고, 데이터를 채운다', html: `
      <p>누구나 쓰는 경로 기능(남색)과, 회원·관리자만 쓰는 기능을 색으로 나눴습니다.</p>
      <ul>
        <li><b>공통</b>: 출발지·목적지 검색, 후보 경로 비교, 지도 레이어 조회, 긴급 신고</li>
        <li><b>비회원</b>: 카카오 로그인(«include» 카카오 OAuth 인증) · <b>회원</b>: 즐겨찾기 관리</li>
        <li><b>관리자</b>: 공공데이터 수집(«include» 차단 감지·호출 간격), 밀도·경사 격자 재계산</li>
        <li><b>«include»</b>: 후보 경로 비교 → 보행자 경로 조회(T Map) · 경로 점수 계산(A·B·C), 점수 계산 → 날씨 보정 조회(기상청)</li>
        <li><b>«extend»</b>: 경로 근처에 급경사지가 있으면 급경사지 경고·우회가 후보 경로 비교를 확장합니다.</li>
      </ul>` },
    'fm-arch': { kind: 'FlatMap · 시스템 아키텍처', title: '공간 데이터를 다루는 Spring Boot 백엔드', html: `
      <p>요청이 위에서 아래로 내려가며 처리되고, 오른쪽 칸은 경로 점수를 매기는 순서입니다.</p>
      <ul>
        <li><b>보안·연결</b>: Vite 개발 서버가 /api를 백엔드로 프록시, 카카오 OAuth, JWT 쿠키 인증, 수집·재계산 API는 Admin API Key로 보호, 운영 프로필에 개발용 기본값이 남아 있으면 기동 거부</li>
        <li><b>처리 구조</b>: Controller → Service → JdbcTemplate(PostGIS)·JPA. 공간 계산은 DB에서 합니다.</li>
        <li><b>HostGuard</b>: 외부 API가 IP를 차단하면 감지해 60분간 멈추고, 실패하면 DB를 바꾸지 않습니다. <b>CSV 적재</b>는 전체 검증 후 한 번에 교체합니다.</li>
        <li><b>점수 순서</b>: T Map 후보 4종 → A 야간 시설 밀도 → B 경사 구간 비율 → C 날씨 보정 → 이동 기준·보행 유형 가중치 → 급경사지 경고·정렬</li>
        <li><b>테스트</b>: 백엔드 469개(실제 PostGIS 통합 테스트 포함), 프론트 105개</li>
        <li><b>실행환경</b>: 로컬 PC에서 프론트(Vite 5 개발 서버, :3000), 백엔드(Java 17 · Spring Boot 3.2, :8080), PostgreSQL + PostGIS(:5432)를 띄워 실행했습니다. 배포용 Docker 설정은 작성만 했고 실행하지는 않았습니다.</li>
      </ul>` },
    'fm-erd': { kind: 'FlatMap · ERD (전체 테이블)', title: 'FK 대신 공간 연산으로 결합하는 스키마', html: `
      <p>테이블 11개를 한 장에 담았습니다. 시설·레이어 테이블은 외래키 없이 <b>PostGIS ST_DWithin(미터 단위)</b>으로 경로선과 결합하고, 외래키는 users–favorites 하나입니다.</p>
      <ul>
        <li><b>safety_facility</b>: CCTV·보안등·경찰시설을 한 테이블로 통합, UNIQUE(facility_type, location)로 중복 적재 방지</li>
        <li><b>facility_density_grid</b>: 시설을 300m 격자로 집계(종류별 개수·밀도 점수)</li>
        <li><b>walk_slope_cell</b>: (cell_i, cell_j) 복합키, DEM 경사를 미리 계산한 약 30m 격자</li>
        <li><b>steep_slope_areas</b>: geom이 원본이고 위경도는 자동 계산(GENERATED) 열입니다.</li>
        <li><b>생활안전 레이어 5종</b>: 사고다발지·보호구역·복지시설·그늘막·경로당</li>
      </ul>` },
    'tp-uc': { kind: 'TriPlanner · 유스케이스 다이어그램', title: '여행 준비의 처음부터 출발까지', html: `
      <p>역할마다 쓸 수 있는 기능의 색이 다르고, 남색은 누구나 쓰는 공통 기능입니다(발표 자료와 같은 그림).</p>
      <ul>
        <li><b>비회원</b>: 회원가입(«include» 약관·개인정보 동의), 로그인(«extend» 네이버 로그인)</li>
        <li><b>회원</b>: 여행 일정 관리(«include» 장소 검색), AI 챗봇 일정 생성, 준비물 체크리스트, 실시간 여행 알림, 회원 정보 관리·탈퇴(«extend» 탈퇴 메일 인증), 문의 작성</li>
        <li><b>AI 챗봇 일정 생성</b>: «include» 후보 장소 검색 · LLM 일정 작성 · 날씨·특보·뉴스 확인</li>
        <li><b>공통</b>: 축제 달력·공유 일정·공지 조회 · <b>관리자</b>: 회원 경고·강제 탈퇴, 문의 답변, 공지·FAQ·약관 관리</li>
        <li>외부 시스템: 네이버 API, Amazon Bedrock, 공공데이터·뉴스 API, 메일 서버</li>
      </ul>` },
    'tp-arch': { kind: 'TriPlanner · 시스템 아키텍처', title: 'Spring Boot와 RAG 서버를 나눈 구조', html: `
      <p>요청이 위에서 아래로 내려가며 처리되고, 백엔드는 AI 서버를 불러 일정을 만듭니다. AWS EC2(t3.small, Ubuntu 24.04)에서 Docker Compose로 web(Nginx 1.27 + React 빌드) · backend(Java 25 · Spring Boot) · rag(Python 3.13 · FastAPI) 컨테이너 3개를 운영하고, DB는 Amazon RDS(MySQL 8)입니다.</p>
      <ul>
        <li><b>보안·연결</b>: Nginx(/api 중계), Spring Security, JWT, 네이버 OAuth, /api/admin은 ADMIN만</li>
        <li><b>애플리케이션</b>: Controller 16개 → Service → Repository(JPA), 기능별 패키지와 공통 부품(AI 챗봇 중계·응답 캐시·외부 API·예외 처리)</li>
        <li><b>AI 서버(FastAPI)</b>: 조건 파악 → 날씨·관광지·소식 수집 → 벡터 검색 후보 선정 → LLM 일정 작성 → 영업시간·휴무일 확인 → 검증·조립</li>
        <li><b>자동 작업</b>: 매시 정각 14일 지난 탈퇴 회원 파기, 1분마다 만료된 인증번호 삭제</li>
        <li><b>데이터·외부</b>: Amazon RDS(MySQL, 장소 벡터 포함), Bedrock Claude Haiku, 공공데이터·TMAP·연합뉴스, 네이버 API·메일</li>
      </ul>` },
    'tp-erd': { kind: 'TriPlanner · ERD (전체 테이블)', title: '여행 → 일차 → 일정 항목의 식별 관계', html: `
      <p>발표에서 두 장으로 나눴던 ERD를 <b>15개 테이블 한 장</b>으로 합쳤습니다. 식별 관계는 실선, 비식별 관계는 점선입니다.</p>
      <ul>
        <li><b>trip_day</b>(trip_id, day_number), <b>trip_item</b>(trip_id, day_number, item_no): 복합키라 순서를 바꿔도 항목 번호가 유지됩니다.</li>
        <li><b>trip_checklist_item</b>, <b>festival_schedule</b>(festival_id, year)도 식별 관계, trip_item → place는 0 또는 1입니다.</li>
        <li><b>고객지원</b>: inquiry(공개·비공개 문의), user_warning(경고 3회 → 강제 탈퇴), notice · faq · site_document</li>
        <li><b>AI 전용</b>: tour_place(문장 벡터 384차원) · tour_region, 다른 테이블과 FK 없이 content_id로만 대응</li>
        <li>탈퇴한 회원은 14일 뒤 여행·문의·경고까지 함께 삭제됩니다.</li>
      </ul>` }
  };
  const peek = document.getElementById('doc-peek'), dd = document.getElementById('doc-dialog');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let peekTimer = 0;
  const openDoc = key => {
    const d = DOCS[key]; if (!d || !dd) return;
    clearTimeout(peekTimer); peek.classList.remove('on');
    document.getElementById('doc-kind').textContent = d.kind;
    document.getElementById('doc-title').textContent = d.title;
    const img = document.getElementById('doc-img');
    const fig = document.querySelector(`figure[data-doc="${key}"] img`);
    img.src = fig.getAttribute('src'); img.alt = d.kind;
    let full = document.getElementById('doc-full');
    if (!full) {
      full = document.createElement('a'); full.id = 'doc-full'; full.target = '_blank'; full.rel = 'noopener';
      full.textContent = fine ? '원본 크기로 보기 ↗' : '크게 보기 ↗ (확대 가능)';
      img.closest('figure').appendChild(full);
    }
    full.href = img.src;
    document.getElementById('doc-text').innerHTML = d.html;
    dd.showModal ? dd.showModal() : dd.setAttribute('open', '');
  };
  // 폰 한 페이지(all.html): 설계 문서 설명을 그림 아래에 펼쳐 둔다 (누르지 않아도 읽힘)
  if (document.body.classList.contains('all')) {
    document.querySelectorAll('figure.doc[data-doc]').forEach(f => {
      const d = DOCS[f.dataset.doc]; if (!d) return;
      const box = document.createElement('div'); box.className = 'doc-inline';
      box.innerHTML = `<h4>${d.title}</h4>${d.html}<a href="${f.querySelector('img').getAttribute('src')}" target="_blank" rel="noopener">그림 크게 보기 ↗</a>`;
      f.after(box);
    });
    document.querySelectorAll('.blueprint-title small').forEach(s => { s.textContent = '그림을 누르면 크게 볼 수 있어요'; });
    // 내려 보는 위치에 맞춰 위쪽 메뉴 표시
    const links = [...document.querySelectorAll('.topbar nav a[href^="#"]')];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('body.all > section[id]').forEach(s => io.observe(s));
  }
  if (!fine) document.querySelectorAll('.blueprint-title small').forEach(s => { s.textContent = '누르면 크게 · 설명'; });
  document.querySelectorAll('figure.doc').forEach(f => {
    const key = f.dataset.doc;
    if (fine && peek) {
      f.addEventListener('mouseenter', () => {
        clearTimeout(peekTimer);
        peekTimer = setTimeout(() => {
          peek.querySelector('img').src = f.querySelector('img').getAttribute('src');
          peek.querySelector('p').textContent = (DOCS[key] || {}).kind + ' — 누르면 설명을 볼 수 있어요';
          peek.classList.add('on');
        }, 300);
      });
      f.addEventListener('mouseleave', () => { clearTimeout(peekTimer); peek.classList.remove('on'); });
    }
    f.addEventListener('click', () => openDoc(key));
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDoc(key); } });
  });
  if (dd) {
    dd.querySelector('.close').addEventListener('click', () => dd.close());
    dd.addEventListener('click', e => { if (e.target === dd) dd.close(); });
  }

  // 시연 영상: 카드를 누르면 팝업으로 재생
  const vd = document.getElementById('video-dialog');
  if (vd) {
    const v = document.getElementById('vd-video');
    document.querySelectorAll('.demo-card').forEach(c => c.addEventListener('click', () => {
      document.getElementById('vd-title').textContent = c.dataset.title;
      v.src = c.dataset.video; vd.showModal(); v.play().catch(() => {});
    }));
    const stop = () => { v.pause(); v.removeAttribute('src'); v.load(); };
    vd.querySelector('.close').addEventListener('click', () => vd.close());
    vd.addEventListener('click', e => { if (e.target === vd) vd.close(); });
    vd.addEventListener('close', stop);
  }

  // image viewer
  const dlg = document.getElementById('viewer');
  if (dlg && dlg.showModal) {
    const img = dlg.querySelector('img'), cap = dlg.querySelector('p');
    document.querySelectorAll('[data-gallery] figure').forEach(f => {
      f.tabIndex = 0;
      const open = () => {
        const src = f.querySelector('img');
        img.src = src.currentSrc || src.src; img.alt = src.alt;
        cap.textContent = (f.querySelector('figcaption') || {}).textContent || '';
        dlg.showModal();
      };
      f.addEventListener('click', open);
      f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    dlg.querySelector('.close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }
})();

// 홈 화면에 추가하면 앱처럼 열리도록 서비스 워커 등록
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
