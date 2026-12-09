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
      <p>UML 2.5 표기로 시스템 경계 안에 기능(유스케이스)을, 바깥에 사용자(액터)와 외부 시스템을 두었습니다. 회원은 비회원의 기능을 모두 쓸 수 있으므로 <b>일반화(속이 빈 삼각형)</b>로 연결했습니다.</p>
      <ul>
        <li><b>비회원</b>: 회원가입, 로그인, 상품 검색·조회, 공지·FAQ 조회</li>
        <li><b>회원</b>: 상품 등록·관리, 찜하기, 거래 요청·진행, 알림 확인, 1:1 문의, 회원정보 관리·탈퇴</li>
        <li><b>관리자</b>: 회원 관리(경고·정지), 상품 관리, 공지·FAQ 관리, 1:1 문의 답변, 통계 조회</li>
        <li><b>«include»</b>(항상 함께 실행): 회원가입 → 주소 검색, 상품 등록 → 이미지 업로드, 거래 요청·문의 답변·회원 관리 → 알림 생성</li>
        <li><b>«extend»</b>(선택적으로 확장): 소셜 로그인 → 로그인, 거래 장소 지도 보기 → 상품 조회</li>
        <li>외부 시스템: 다음 우편번호, 네이버·카카오 로그인, 카카오 지도 API</li>
      </ul>` },
    'jsp-arch': { kind: '중고모아 · 소프트웨어 아키텍처', title: '프레임워크 없이 세운 MVC Model 2', html: `
      <p>Tomcat 11 위에서 요청이 <b>Controller → Model → DB</b>로 흐르고, 결과는 JSP View로 forward되어 HTML로 응답됩니다.</p>
      <ul>
        <li><b>Controller</b>: @WebServlet 4개(/member · /product · /trade · /customer)와 폼 처리용 *_action.jsp</li>
        <li><b>Model</b>: DAO 5개(Member · Product · Trade · Customer · Notification)와 DTO 6종. 거래 요청·완료는 TradeDAO에서 트랜잭션으로 묶습니다.</li>
        <li><b>Util</b>: DBManager가 JDBC(MariaDB Connector/J) 연결을, FileUtil이 multipart 이미지 업로드를 맡습니다.</li>
        <li><b>View</b>: JSP 51개, 공통 header·footer를 include</li>
        <li><b>외부 연동</b>: 네이버 로그인은 서버(naver_callback.jsp)에서 토큰·프로필을 요청하고, 카카오 지도·다음 우편번호·카카오 로그인은 브라우저 SDK로 호출합니다.</li>
      </ul>` },
    'jsp-erd': { kind: '중고모아 · ERD', title: '회원을 중심으로 얽힌 거래 데이터', html: `
      <p>IE(까마귀발) 표기입니다. 막대(‖)는 정확히 1, 원과 까마귀발(○&lt;)은 0개 이상을 뜻하고, 대리키를 쓰는 비식별 관계라 점선으로 그렸습니다. 테이블 10개, 외래키 9개입니다.</p>
      <ul>
        <li><b>member</b>가 상품(판매), 거래 요청(구매자·판매자 두 관계), 찜, 알림의 부모입니다.</li>
        <li><b>traderequest</b>는 UNIQUE(product_id, buyer_id)로 같은 상품에 중복 요청을 막습니다.</li>
        <li><b>wishlist</b>는 UNIQUE(user_id, product_id)로 중복 찜을 막고, 회원·상품이 지워지면 함께 지워집니다(ON DELETE CASCADE).</li>
        <li><b>product</b>는 category에 속하고, 상세 이미지는 productimage로 분리했습니다.</li>
        <li>inquiry.user_id와 notice.writer_id는 회원 ID를 저장하지만 FK 제약은 없습니다.</li>
      </ul>` },
    'fm-uc': { kind: 'FlatMap · 유스케이스 다이어그램', title: '경로를 고르고, 위험을 확인하고, 데이터를 채운다', html: `
      <p>사용자가 경로를 비교하는 흐름과, 관리자가 공공데이터로 지도를 채우는 흐름을 한 그림에 담았습니다.</p>
      <ul>
        <li><b>사용자</b>: 출발지·목적지 검색, 후보 경로 비교, 지도 레이어 조회, 긴급 신고</li>
        <li><b>회원</b>(사용자의 일반화): 카카오 로그인, 즐겨찾기 관리</li>
        <li><b>관리자</b>: 공공데이터 수집, 밀도·경사 격자 재계산</li>
        <li><b>«include»</b>: 후보 경로 비교 → 보행자 경로 조회(T Map) · 경로 점수 계산(A·B·C), 점수 계산 → 날씨 보정 조회(기상청)</li>
        <li><b>«extend»</b>: 급경사지 경고 확인 → 후보 경로 비교, 우회 경로 요청 → 급경사지 경고 확인</li>
      </ul>` },
    'fm-arch': { kind: 'FlatMap · 소프트웨어 아키텍처', title: '공간 데이터를 다루는 Spring Boot 백엔드', html: `
      <p>C4 컨테이너 수준으로 그렸습니다. 백엔드 안은 계층으로 나누고, 화살표는 호출 방향을 뜻합니다.</p>
      <ul>
        <li><b>backend</b>(Spring Boot 3.2, Java 17): JWT 쿠키·관리자 API 키 필터 → Controller → 경로 점수·우회 / 밀도 격자·경사·수집 서비스 → JdbcTemplate(PostGIS)·JPA</li>
        <li><b>External Client · HostGuard</b>: 외부 API가 IP를 차단하면 감지해 60분간 호출을 멈추고, 수집이 실패하면 DB를 바꾸지 않습니다.</li>
        <li><b>로컬 파일</b>: Copernicus 30m DEM과 급경사지·보안등 CSV를 읽어 격자와 표본을 적재합니다.</li>
        <li><b>DB</b>: PostgreSQL + PostGIS, 스키마는 Flyway V1~V5로 관리합니다.</li>
        <li><b>배포 준비</b>: docker-compose.prod(PostGIS + backend + Nginx)와 GitHub Actions CI</li>
      </ul>` },
    'fm-erd': { kind: 'FlatMap · ERD', title: 'FK 대신 공간 연산으로 결합하는 스키마', html: `
      <p>시설·레이어 테이블은 외래키 없이 <b>PostGIS ST_DWithin(미터 단위)</b>으로 경로선과 결합합니다. 외래키는 users–favorites 하나입니다.</p>
      <ul>
        <li><b>safety_facility</b>: CCTV·보안등·경찰시설을 한 테이블로 통합했습니다. UNIQUE(facility_type, location)로 같은 시설의 중복 적재를 막습니다.</li>
        <li><b>facility_density_grid</b>: 시설을 300m 격자로 집계(종류별 개수·밀도 점수)</li>
        <li><b>walk_slope_cell</b>: (cell_i, cell_j) 복합키, DEM 경사를 미리 계산해 둔 약 30m 격자</li>
        <li><b>steep_slope_areas</b>: geom이 원본이고 위경도는 GENERATED 열로 파생합니다. 경사 단위는 각도(°)입니다.</li>
        <li><b>생활안전 레이어 5종</b>: 위경도에서 geom을 자동 생성하고, GIST 공간 인덱스를 둡니다.</li>
      </ul>` },
    'tp-uc': { kind: 'TriPlanner · 유스케이스 다이어그램', title: '여행 준비의 처음부터 출발까지', html: `
      <p>비회원 → 회원 → 관리자로 이어지는 일반화와, 공공 API·LLM 같은 보조 액터(«system»)를 오른쪽에 두었습니다.</p>
      <ul>
        <li><b>비회원</b>: 회원가입, 로그인(«extend» 네이버 로그인), 축제 달력·공유 일정 조회</li>
        <li><b>회원</b>: 여행 일정 관리(«include» 장소 검색), 동선·길찾기 조회, 체크리스트, 프로필 관리·탈퇴, 여행 위험 알림 확인</li>
        <li><b>AI 챗봇 일정 생성</b>: «include» 공공데이터 후보 검색, 생성 결과는 «extend» 챗봇 일정 저장으로 내 여행이 됩니다.</li>
        <li><b>관리자</b>: 회원 관리·탈퇴 복구</li>
        <li>외부 시스템: 네이버 API, SK Tmap, 한국관광공사 TourAPI, LLM(Ollama·Bedrock), 기상청·에어코리아</li>
      </ul>` },
    'tp-arch': { kind: 'TriPlanner · 소프트웨어 아키텍처', title: 'Spring Boot와 RAG 서버를 나눈 구조', html: `
      <p>AWS EC2 한 대에서 Docker Compose로 web · backend · rag 컨테이너를 운영하고, DB는 RDS를 씁니다.</p>
      <ul>
        <li><b>web</b>: Nginx가 React 빌드 파일을 서비스하고 /api를 백엔드로 넘깁니다.</li>
        <li><b>backend</b>(Spring Boot 4.1, Java 25): Security(JWT) → Controller → Service → Repository(JPA), 외부 API 클라이언트와 TTL 캐시</li>
        <li><b>rag</b>(FastAPI): 챗봇 API·진행 상황 → 규칙 파서·대화 상태 → 키워드+벡터 하이브리드 검색 → 일정 생성·동선 최적화 → LLM 클라이언트</li>
        <li>프론트는 RAG 서버를 직접 부르지 않고 <b>백엔드를 거쳐</b> 호출합니다(인증·로깅 일원화).</li>
        <li><b>DB</b>: RDS MySQL(로컬 MariaDB 11.8), tour_place에 장소 벡터 384차원을 저장합니다.</li>
      </ul>` },
    'tp-erd': { kind: 'TriPlanner · ERD', title: '여행 → 일차 → 일정 항목의 식별 관계', html: `
      <p>IE 표기입니다. 부모의 기본키를 물려받는 <b>식별 관계는 실선</b>, 그렇지 않은 관계는 점선입니다. 2026.12.01 실제 DB 스키마를 기준으로 그렸습니다.</p>
      <ul>
        <li><b>trip_day</b> (trip_id, day_number), <b>trip_item</b> (trip_id, day_number, item_no): 복합키라서 순서를 바꿔도 항목 번호가 유지됩니다.</li>
        <li><b>trip_checklist_item</b> (trip_id, item_no), <b>festival_schedule</b> (festival_id, year)도 식별 관계입니다.</li>
        <li>trip_item → place는 장소 없이 메모만 있는 항목을 위해 0 또는 1(NULL 허용)입니다.</li>
        <li>UNIQUE: user.email, trip.share_code(공유 링크), place.content_id(TourAPI ID)</li>
        <li><b>tour_place · tour_region</b>: RAG용 장소 벡터 테이블(전국 47,703곳), FK 없이 지역코드로 참조합니다.</li>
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
    document.getElementById('doc-text').innerHTML = d.html;
    dd.showModal ? dd.showModal() : dd.setAttribute('open', '');
  };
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
