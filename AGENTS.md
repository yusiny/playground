# AGENTS.md

이 저장소는 프론트엔드 기술을 학습하고, 실험 프로젝트와 README 문서로 내용을 정리하는 playground입니다.

## 기본 목표

- 새 프로젝트를 만들 때는 학습 주제를 먼저 파악하고, 그 주제에 가장 잘 맞는 최소한의 기술 스택을 선택합니다.
- 실험 코드는 명확하고 작게 유지하되, 실제 프론트엔드 프로젝트에서 쓰는 구조와 도구를 최대한 현실적으로 사용합니다.

## 프로젝트 생성 기준

새 학습 프로젝트를 세팅할 때는 루트에 주제별 디렉터리를 만들고 그 안에 독립 프로젝트를 구성합니다.

예시:

```text
production/
  list-optimization/
  react-router-practice/
  next-rendering-strategies/
```

프로젝트 이름은 학습 주제가 드러나도록 kebab-case로 작성합니다. 이름은 핵심 주제만 담고 `-playground` postfix는 붙이지 않습니다.

예시:

```text
scroll-restoration
react-router-practice
next-rendering-strategies
```

## 기본 폴더 구조

프로젝트는 기본적으로 아래 구조를 따릅니다.

```text
src/
  pages/
  components/
  hooks/
  api/
  data/
  types/
  queries/
  router/
  styles/
```

각 페이지는 `pages` 하위에 페이지별 폴더를 만들고, 그 안에 페이지 컴포넌트를 둡니다.

예시:

```text
src/pages/
  Home/
    HomePage.tsx
  BasicList/
    BasicListPage.tsx
  InfiniteList/
    InfiniteListPage.tsx
```

## 프로젝트 계획

사용자가 "스크롤 위치 복원", "무한 스크롤", "SSR 캐싱"처럼 프로젝트 목적이나 학습 주제를 제공하면, 바로 구현부터 시작하지 않고 먼저 짧은 계획을 세웁니다.

계획에는 다음 내용을 포함합니다.

- 프로젝트 목적: 이 실험으로 확인하려는 핵심 질문
- 필요한 페이지: 목록, 상세, 설정, 결과 확인 화면 등 학습 주제에 필요한 화면 구성
- 페이지별 데이터: 각 화면이 필요로 하는 데이터 shape, 로딩 방식, 상태 변화
- 사용자 흐름: 어떤 행동을 통해 학습 주제가 드러나는지
- 기술 선택: CSR/SSR, 라우터, 스타일링, 데이터 fetching, 상태 관리 선택 이유
- 검증 루프: 어떤 시나리오로 성공 여부를 확인할지

계획이 단순한 경우에는 간단히 정리한 뒤 바로 구현합니다. 선택지가 많거나 학습 목표가 모호하면 사용자에게 확인 질문을 합니다.

## 스택 선택 원칙

요청에 명시된 스택이 있으면 우선 따릅니다. 명시가 없다면 아래 기준으로 선택합니다.

### 렌더링 방식

- 단순 UI, 브라우저 API, 상태 관리, 성능 최적화, 컴포넌트 패턴 학습: Vite + React 기반 CSR을 우선 사용합니다.
- SSR, SSG, 서버 컴포넌트, 라우트 기반 데이터 fetching, 메타데이터, 이미지 최적화 학습: Next.js를 사용합니다.

### 라우터

- React 생태계의 표준적인 SPA 라우팅, nested routes, data router로 충분한 상황이라면 React Router DOM을 사용합니다.
- 타입 안정적인 라우팅과 loader 중심 설계를 학습하려면 TanStack Router를 고려합니다.
- 파일 기반 라우팅, SSR, App Router, 서버 기능이 중요하면 Next.js를 사용합니다.

### 스타일링

- 빠른 UI 실험, 반응형 레이아웃, 디자인 토큰 학습: Tailwind CSS를 사용합니다.
- 스타일링 컴포넌트 라이브러리가 필요하면 shadcn/ui, Chakra UI 등 최소한의 UI 라이브러리를 설치할 수 있습니다.
- UI 라이브러리는 요청이 있거나 학습 목표, 접근성, 생산성에 직접 도움이 될 때만 추가합니다. 간단한 Spinner, Divider 컴포넌트는 직접 구현합니다.

### 상태 관리와 데이터 fetching

- 컴포넌트 로컬 상태와 React 기본 패턴으로 충분하면 외부 상태 관리 라이브러리를 추가하지 않습니다.
- 서버 상태, 캐싱, pagination, optimistic update 학습: TanStack Query를 사용합니다.
- 클라이언트 전역 상태 학습: Zustand, Jotai, Redux Toolkit 중 학습 목표에 맞는 것을 선택합니다.
- form 학습: React Hook Form, Zod 등을 필요에 따라 조합합니다.

TanStack Query를 사용할 경우 queryKey는 `src/queries/queryKeys.ts`에서 상수 팩토리 형태로 관리합니다.

예시:

```ts
const PRODUCT_KEYS = {
    all: ["products"] as const,

    lists: () => [...PRODUCT_KEYS.all, "list"] as const,
    list: (filters: object) => [...PRODUCT_KEYS.lists(), { filters }] as const,

    details: () => [...PRODUCT_KEYS.all, "detail"] as const,
    detail: (id: string) => [...PRODUCT_KEYS.details(), id] as const,
};
```

## 데이터 사용 원칙

필요한 데이터는 실제 API에 가까운 흐름을 우선합니다.

- 공개 mock API가 학습 목적에 맞으면 우선 사용합니다.
- 적절한 mock API가 없거나 네트워크 의존성이 학습을 방해하면 프로젝트 내부의 JSON 파일을 사용합니다.
- SSR, route handler, API endpoint 자체가 학습 주제에 포함될 때는 프레임워크의 서버 엔드포인트를 만들 수 있습니다.
- 데이터 shape는 README에 남깁니다.

## 구현 원칙

- 과한 보일러플레이트보다 학습 주제가 잘 드러나는 구조를 우선합니다.
- 예제 데이터는 작게 시작하되, 성능이나 비동기 흐름을 학습하는 경우 현실적인 크기와 실패 상태를 포함합니다.
- 로딩, 에러, 빈 상태, 모바일 레이아웃처럼 사용자가 실제로 마주치는 상태를 함께 구현합니다.
- 접근성 기본값을 지킵니다: semantic HTML, label, focus state, keyboard interaction을 확인합니다.
- 외부 라이브러리를 추가할 때는 README에 사용 이유와 대안을 간단히 기록합니다.
- 새 프로젝트를 만들 때는 `.gitignore`를 포함합니다. 기본 항목은 `node_modules`, `dist`, `.env*`, 로그 파일, `.DS_Store`, IDE 설정 파일입니다.

## README 작성 원칙

각 프로젝트에는 `README.md`를 두고 각 기술 선택 및 프로젝트 세팅 내용을 정리합니다.

```md
## 기타

### 기술 스택

(각 기술 스택과 선택 이유를 표로 정리)

### 프로젝트 세팅 내용

#### 페이지 구성

(페이지별 역할을 표로 정리)

#### Mock data 구성

- mock data 파일 위치 링크
- API 파일 위치 링크
- 데이터 shape 예시를 JSON 코드 블록으로 작성
```

## 커밋 메시지 규칙

- AI가 만드는 커밋 제목은 항상 `🤖` 아이콘으로 시작합니다.
- 커밋 메시지는 제목과 본문 모두 한글로 작성합니다.
- 변경 내용에 대한 추가 설명이 필요한 경우, 본문에 변경한 이유를 bullet point로 작성합니다.
