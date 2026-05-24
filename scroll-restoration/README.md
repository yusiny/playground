# 스크롤 복원

CSR 환경에서 목록에서 상세로 이동한 뒤 다시 돌아오는 흐름을 케이스별로 테스트하기 위한 프로젝트이다.

<br/>

## 기타

### 기술 스택

| 기술 | 선택 이유 |
| --- | --- |
| Vite + React | CSR 환경에서 스크롤 복원 문제를 직접 관찰하기 좋음 |
| React Router DOM | 목록/상세/뒤로가기 흐름을 단순하게 구성하기 좋음 |
| TanStack Query | 무한 스크롤과 캐시 상태를 테스트하기 좋음 |
| TanStack Virtual | 대량 리스트에서 index/offset 기반 복원 실험을 하기 좋음 |
| Tailwind CSS | 빠르게 실험 UI를 구성하기 좋음 |
| 내부 mock API | 네트워크 의존 없이 로딩 지연과 pagination을 제어하기 좋음 |

<br/>

### 프로젝트 세팅 내용

#### 페이지 구성

| 페이지 | 역할 |
| --- | --- |
| `/` | 세 가지 실험 케이스로 이동하는 홈 |
| `/basic` | 일반 목록에서 목록 → 상세 → 뒤로가기 흐름 테스트 |
| `/infinite` | 무한 스크롤에서 여러 page 로드 후 상세 이동 테스트 |
| `/virtualized` | 10,000개 대량 리스트에서 가상화 환경 테스트 |
| `/products/:id` | 상세 페이지. `Back` 또는 브라우저 뒤로가기 테스트용 |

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
