# 이동희 · 백엔드 개발자 포트폴리오

도시를 걷듯 세 프로젝트를 둘러보는 웹 포트폴리오입니다.

| 정류장 | 프로젝트 | 핵심 |
|---|---|---|
| ① 평지의 마트 | **중고모아** (JSP · Servlet · JDBC · MariaDB) | MVC Model 2, JDBC 트랜잭션, 관리자 페이지, 외부 API 연동 |
| ② 오르막길 | **FlatMap** (Spring Boot 3.2 · PostGIS · Flyway) | 경로 점수(A 시설 · B 경사 · C 날씨), 공간 쿼리, 실패에 강한 수집기, 통합 스키마 |
| ③ 언덕 위 여행사 | **TriPlanner** (Spring Boot 4.1 · FastAPI · MariaDB VECTOR · AWS) | RAG 일정 생성, 하이브리드 검색, ONNX 메모리 절감, 배포 |

## 구성

```
index.html          첫 화면 (도시 그림)
junggomoa.html      중고모아
flatmap.html        FlatMap
triplanner.html     TriPlanner
stack.html          기술 스택
assets/style.css    스타일
assets/main.js      스카이라인 생성, 이미지 확대 보기
videos/             프로젝트 시연 영상(MP4)과 포스터
img/                프로젝트 화면 캡처
diagrams/           유스케이스 · 소프트웨어 아키텍처 · ERD
.nojekyll           GitHub Pages가 파일을 그대로 서비스하도록
```

빌드 과정이 없는 정적 사이트입니다. `index.html`을 브라우저로 바로 열어도 됩니다.

## GitHub Pages로 공개하기

1. GitHub에서 새 저장소를 만듭니다 (예: `portfolio`, Public).
2. 이 폴더의 파일을 저장소 루트에 올립니다.
   ```bash
   git init
   git add .
   git commit -m "포트폴리오 웹 페이지"
   git branch -M main
   git remote add origin https://github.com/<아이디>/<저장소>.git
   git push -u origin main
   ```
3. 저장소 **Settings → Pages → Build and deployment**에서 Source를 **Deploy from a branch**, Branch를 **main / (root)** 로 저장합니다.
4. 1~2분 뒤 `https://<아이디>.github.io/<저장소>/` 에서 볼 수 있습니다.
   저장소 이름을 `<아이디>.github.io`로 만들면 `https://<아이디>.github.io/` 주소가 됩니다.
