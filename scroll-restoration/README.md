# 스크롤 복원

CSR 환경에서 목록에서 상세로 이동한 뒤 다시 돌아오는 흐름을 정리한다.

<br/>

## Scroll Restoration이란?

사용자가 페이지를 떠났다가 다시 돌아왔을 때, **이전에 보고 있던 스크롤 위치를 자동으로 복구하는 기능**이다.

전통적인 (MPA<i>\*</i>)에서는 브라우저가 직접 관리하므로, 스크롤 위치 역시 history entry 단위로 자동 저장 및 복원된다. <i>\*Multi-Page Application</i>

**[예시]**

1. 페이지를 떠나기 전에, 현재 scrollY 값을 브라우저의 세션 히스토리에 저장한다.

    ```jsx
    historyEntry = {
        url: "/posts",
        scrollX: 0,
        scrollY: 1840,
    };
    ```

2. 뒤로 가기(popstate) 발생 시 브라우저는 저장된 위치로 자동 이동한다.

    `window.scrollTo(savedX, savedY)`

[History.scrollRestoration - Web API | MDN](https://developer.mozilla.org/ko/docs/Web/API/History/scrollRestoration)

<br/>

### **SPA에서 어려운 이유?**

---

- SPA는 실제 document navigation이 아니라 **`history.pushState()` 기반**의 **클라이언트 라우팅**을 사용한다. (≠ 실제 document 이동)
    - 이로 인해 하단으로 스크롤을 내린 상태에서 B 페이지로 이동했을 때, 스크롤 위치가 그대로인 현상 발생
- CSR 환경에서는 데이터 fetch, Suspense, Lazy Loading 등으로 인해 **DOM 렌더링 시점과 스크롤 복원 시점**이 어긋날 수 있다.
    - 콘텐츠가 모두 렌더링된 이후, 충분한 scrollHeight를 가진 후에야 해당 위치로 스크롤 복원 가능

<br/>

<br/>

## 케이스 별 스크롤 복구 시나리오

[프론트엔드 개발자를 위한 5가지 스크롤 복구 시나리오와 실전 코드 팁](https://oliveyoung.tech/2025-07-30/scroll-restoration/)을 참고하여, 케이스 별 스크롤 복구 구현 방식을 테스트해 보았다.

### 1️⃣ 정적인 데이터 상황

페이지로 돌아왔을 때, DOM 높이가 즉시 복구되므로 **저장된 scrollY로 스크롤 위치를 바로 이동**시키면 된다.

navigation 전/후를 감지하여 스크롤 위치 저장 및 복원을 처리해 주어야 한다. 하지만, React Router는 공식적으로 이러한 콜백 및 리스너를 대신 [`<ScrollRestoration />`](https://reactrouter.com/api/components/ScrollRestoration) 컴포넌트를 제공한다.

🔥 이를 직접 구현하려면 <b>라우팅 전/후를 감지</b>할 수 있어야 하는데, React Router에서는 이를 공식 제공하지 않는다! 따라서, 일반적 복구 시나리오는 제공되는 컴포넌트를 사용하였다.

<br/>

**[기본 원리]**

```typescript
// 1. 브라우저 기본 복원을 `manual`로 전환한다.
// 2. navigation 전에 현재 { location.key: window.scrollY }를 저장한다.
// 3. POP으로 돌아오면 (1) 저장된 key의 scrollY를 복원하거나 (2) top 이동을 수행한다.
```

<br/>

**[주요 코드]**

- [`<ScrollRestoration/>`](https://github.com/remix-run/react-router/blob/abcabd593fb8abe5c30bd42d95489fd9df2ef243/packages/react-router/lib/dom/lib.tsx#L2064)
    - CSR에서는 내부의 *useScrollRestoration()* 으로 스크롤 복원 기능 활성화
    - SSR/framework 환경에서는 hydration 전에 sessionStorage에 저장된 위치를 복원하기 위한 inline script 주입
- [useScrollRestoration()](https://github.com/remix-run/react-router/blob/abcabd593fb8abe5c30bd42d95489fd9df2ef243/packages/react-router/lib/dom/lib.tsx#L3079)
    - 브라우저 기본 복원 설정 off, pagehide 시점에 스크롤 위치를 세션 스토리지와 동기화 등
- [**startNavigation()**](https://github.com/remix-run/react-router/blob/abcabd593fb8abe5c30bd42d95489fd9df2ef243/packages/react-router/lib/router/router.ts#L1854) - 화면 이동 시 스크롤 위치 저장

<br/>

<br/>

### 2️⃣ 동적인 데이터 상황

> 🔥 라우팅 전/후 감지는 어떻게 해야 할까?

라우팅 전/후를 감지하기 위해 tricky한 방법을 사용했다. ([useRouteCallback.ts](./src/hooks/useRouteCallback.ts))

- **useBlocker()** 로 블락킹되는 시점을 **라우팅 전**으로, **useLocation()** 으로 변경됨을 **라우팅 후**로 확인하는 방식이다.
- Tanstack Router에서는 beforeLoad, onRendered 같은 훅을 제공하기 때문에 더 깔끔하게 구현할 수 있을 것 같다 ㅠ

<br/>

**[CASE 1] - Lazy Load 등으로 데이터가 늦게 로드되는 경우** ([DefferedListPage.tsx](./src/pages/DefferedList/DefferedListPage.tsx))

: 목록으로 돌아왔는데 데이터가 아직 안 그려진 상태라면, 이전 `scrollY`로 바로 이동할 수 없다. 따라서 skeleton으로 먼저 높이를 확보한 뒤, `scrollY`로 스크롤 위치를 조정해야 한다.

```typescript
// 1. snapshot.scrollY만큼 skeleton 높이 확보
await setSkeleton();

// 2. scrollY 기준 복구
dynamicScrollManager.restoreByScrollY(locationKey);
```

<br/>

**[CASE 2] - 무한 스크롤** ([InfiniteListPage.tsx](./src/pages/InfiniteList/InfiniteListPage.tsx))

: 무한 스크롤에서는 복원하려는 상품이 있는 page 데이터를 먼저 조회해야 DOM에서 앵커 혹은 스크롤 위치로 이동시킬 수 있다.

구현 방법은 이렇게 세 가지가 있을 것 같다.

|                                                  | 설명                                                                                       | 단점                                                                                                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| 1. 데이터 먼저 복구 후 anchor 복원               | 필요한 pages fetch 동안 DOM 렌더 대기 & anchor 기준 scroll 복원하는 방식                   | fetch 동안 대기하는 동안 UX가 어색함                                                                                           |
| 2. skeleton으로 scrollY 먼저 복원 후 anchor 보정 | skeleton으로 높이 확보 & scrollY로 먼저 이동 -> 필요한 pages fetch & anchor 기준 최종 보정 | 1보다는 UX가 낫긴 하지만 동일하게 이전 페이지 돌아왔음에도 로딩 마주함 & 실제 페치 후 미세 이동으로 튀는 것처럼 느껴질 수 있음 |
| 3. Query cache 자체를 저장 ✅                    | pages + pageParams + anchor 모든 정보를 보관한 후, 이를 query cache로 넣어 한번에 복원     | scroll manager가 서버 상태까지 들고 있게 되어 책임이 커짐 (session storage 까지 저장 시 과도한 메모리 사용 가능성)             |

```typescript
// 1. meta 정보로 Query Cache 데이터 복원
const snapshot = dynamicScrollManager.getSnapshot(location.key);

const query = useInfiniteQuery({
    initialData: initialSnapshot?.meta?.queryData,
    //...
});

// 2. DOM 렌더 후 앵커 기반 스크롤 복원
await nextFrame();
dynamicScrollManager.restoreByAnchor(locationKey);
```

빠르게 복원되는 대신, scroll manager가 서버 상태 일부까지 들고 있게 된다.  
실제 서비스라면 데이터 크기, stale 정책, persist 위치를 같이 고민해야 할 것 같다.

<br/>

### 3️⃣ 리스트 가상화 상황

가상 리스트는 현재 보이는 row만 DOM에 있다.  
그래서 일반 리스트처럼 "저 anchor 찾아서 이동하면 되겠지"라고 생각하면, 복원 대상 row가 아직 DOM에 없어서 실패할 수 있다.

처음에는 `index + offsetWithinRow`를 직접 저장하는 방식도 고민했는데, TanStack Virtual에서 이미 복원에 쓸 수 있는 API를 제공하고 있었다.  
그래서 최종적으로는 `takeSnapshot()`, `initialMeasurementsCache`, `initialOffset` 조합을 사용했다. [TanStack Virtual - Virtualizer API](https://tanstack.com/virtual/latest/docs/api/virtualizer)

<br/>

**[CASE] - 무한 스크롤 + 가상 리스트** ([InfiniteVirtualizedListPage.tsx](./src/pages/InfiniteVirtualizedList/InfiniteVirtualizedListPage.tsx))

```typescript
// 1. 이전 snapshot 복원 (데이터)
const snapshot = dynamicScrollManager.getSnapshot(location.key);

const query = useInfiniteQuery({
    initialData: initialSnapshot?.meta?.queryData,
    // ...
});

// 2. 이전 snapshot 복원 (스크롤 위치)
const rowVirtualizer = useWindowVirtualizer({
    initialOffset: initialSnapshot?.meta?.scrollOffset,
    initialMeasurementsCache: initialSnapshot?.meta?.measurements,
    // ...
});
```

query cache와 virtualizer 측정 cache를 같이 복원해야 해서 제일 복잡하다.  
대신 이전에 로드했던 page와 virtual 위치를 거의 바로 재구성할 수 있다.

> 스크롤 복원은 공통화보다는 케이스 별로 저장해야 할 정보, 복원 시점 등이 달라 완벽한 구현은 어려웠다. 올리브영 테크 블로그의 이야기처럼 '스크롤 복구을 완벽하게 하기 보다는, 사용자가 불편함을 느끼지 않을 정도의 적절한 수준을 목표로 하는 것이 현실적인 접근'일 것 같다.

<br/>
<br/>

## 기타

### 기술 스택

| 기술             | 선택 이유                                                       |
| ---------------- | --------------------------------------------------------------- |
| Vite + React     | CSR 환경에서 스크롤 복원 문제를 직접 관찰하기 좋음              |
| React Router DOM | 목록/상세/뒤로가기 흐름을 단순하게 구성하기 좋음                |
| TanStack Query   | 무한 스크롤과 캐시 상태를 테스트하기 좋음                       |
| TanStack Virtual | 가상 리스트에서 측정 cache와 scroll offset 복원을 실험하기 좋음 |
| Tailwind CSS     | 빠르게 실험 UI를 구성하기 좋음                                  |
| 내부 mock API    | 네트워크 의존 없이 로딩 지연과 pagination을 제어하기 좋음       |

<br/>

### 프로젝트 세팅 내용

#### 페이지 구성

| 페이지                  | 역할                                                            |
| ----------------------- | --------------------------------------------------------------- |
| `/`                     | 다섯 가지 실험 케이스로 이동하는 홈                             |
| `/basic`                | 100개 상품을 한번에 조회하는 일반 목록 화면                     |
| `/deffered`             | 1초 후 100개 상품을 한번에 조회하는 데이터가 늦게 로딩되는 화면 |
| `/infinite`             | 무한 스크롤 방식으로 목록을 조회하는 화면                       |
| `/virtualized`          | 10,000개 대량 데이터를 리스트 가상화한 환경                     |
| `/infinite-virtualized` | 10,000개 대량 데이터를 리스트 가상화 + 무한 스크롤 화면         |
| `/products/:id`         | 상세 페이지. `Back` 또는 브라우저 뒤로가기 테스트용             |

#### Mock data 구성

- [mockProducts.ts](./src/data/mockProducts.ts)
- [productApi.ts](./src/api/productApi.ts)

```json
{
    "id": "product-1",
    "name": "수분 진정 세럼 1",
    "brand": "Round Lab",
    "price": 9000,
    "rating": 3.6,
    "thumbnailUrl": "https://picsum.photos/seed/scroll-product-1/240/240",
    "description": "CSR 목록에서 상세로 이동한 뒤 다시 돌아오는 흐름을 테스트하기 위한 mock 상품입니다.",
    "category": "스킨케어"
}
```
