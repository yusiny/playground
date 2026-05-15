# 리스트 최적화

리스트 화면을 구현할 경우, 고려해야 할 3가지 포인트에 대해 정리한다.

<br/>

## ❶ Pagination & Infinite Scroll 적용

‘**한번에 너무 많은 데이터를 가져오는 문제**'를 해결하기 위해, 데이터를 조금씩 가져오는 전략으로 **요청을 최적화**한다.

1. Pagination 컴포넌트를 이용해 구현한다. (번호/[이전]/[다음] 버튼)

2. 혹은, **무한 스크롤 방식**으로 구현한다.
    - [InfiniteScroll.tsx](./src/components/InfiniteScroll.tsx) : Intersection Observer API를 이용해 뷰포트 영역에 intersecting하는지 여부를 확인
    - [useInfiniteScroll.tsx](./src/hooks/useInfiniteScroll.tsx) : Scroll Event Listener를 통해 스크롤 위치와 문서 크기를 기준으로 끝에 닿았는지를 확인

<br/> <br/>

## ❷ 서버 상태 캐싱

‘**같은 데이터를 불필요하게 다시 요청하는 문제**’를 해결하기 위해, 불필요한 요청을 줄이는 **요청 최적화** 및 **로딩 UX를 개선**한다.

- 초기 빈 데이터로 인해 깜박이는 현상을 개선하기 위해, placeholderData 같은 옵션 사용

<br/> <br/>

## ❸ 리스트 가상화 기법

‘**브라우저가 너무 많은 DOM을 렌더링하는 문제**’를 해결하기 위해, 화면에 보일 요소만 렌더링하는 virtualize 방식을 적용하여 **렌더링 최적화**를 한다.

<br/>

**[기본 동작 원리]**

1. 전체 리스트 높이만큼의 가상 공간을 만든다.
2. 현재 뷰포트를 기준으로 보여질 아이템 리스트만 slice 한다.
3. 해당 리스트만 화면에 렌더링한다.

<br/>

> **CASE 1️⃣** - 아이템의 높이가 고정된 경우 ([FixedVirtualizedList.tsx](./src/components/FixedVirtualizedList.tsx))

: `ITEM_HEIGHT`와 `CONTAINER_HEIGHT`를 기반으로 start/end index를 계산하여 보여질 아이템 리스트를 slice 한다.

```typescript
const startIndex = Math.floor(scrollTop / ITEM_HEIGHT);
const visibleCount = Math.ceil(containerHeight / ITEM_HEIGHT);
const endIndex = startIndex + visibleCount - 1;

const start = Math.max(0, startIndex - OVERSCAN);
const end = Math.min(items.length - 1, endIndex + OVERSCAN);

items.slice(start, end - 1);
```

<br/>

> **CASE 2️⃣** - 아이템의 높이가 가변인 경우 ([VirtualizedList.tsx](./src/components/VirtualizedList.tsx))

: 각 아이템의 높이를 구하여 offset 형식으로 저장한 후, binary search 방식으로 start/end index를 탐색해야 한다.

- 각 Row가 마운트된 후, 높이를 저장해야 한다. ([MeasuredDiv.tsx](./src/components/MeasuredDiv.tsx.tsx))

    ```typescript
    const [heights, setHeights] = new Map();

    const handleMeasure = (id: number, height: number;) => {
      setHeights((prev) => {
        if (prev.get(id) === height) return prev;

        const next = new Map(prev);
        next.set(id, height);
        return next;
      })
    };
    ```

- `offsets`과 `totalHeight`를 계산한다.

    ```typescript
    const { offsets, totalHeight } = useMemo(() => {
        const next = new Array(items.length + 1);
        next[0] = 0;

        for (let i = 0; i < items.length; i++) {
            next[i + 1] =
                next[i] +
                (heights.get(i) ?? defaultItemHeight) +
                (i === items - 1 ? 0 : gap);
        }

        return {
          offsets: next;
          totalHeights = next[items.length] + footerHeight;
        }
    }, [heights, footerHeight]);
    ```

- Binary Search로 start/end index를 탐색하여, 보여질 아이템을 slice 한다.

    ```typescript
    const startIndex = bs(offsets, scrollTop);
    const endIndex = bs(offsets, scrollTop + containerHeight);

    const start = Math.max(0, startIndex - OVERSCAN);
    const end = Math.min(items.length - 1, endIndex + OVERSCAN);

    items.slice(start, end - 1);
    ```

<br/> <br/>

> **CASE 3️⃣** - 스크롤 복원과 결합해야 하는 경우

_// TODO : CSR의 스크롤 복원을 정리한 후에 고민할 예정_

<br/><br/>

### 🔥 트러블슈팅

> 각 아이템 사이의 gap을 어떻게 처리할까?

빈 컨테이너 안에서 absolute로 자신의 위치를 지정해야 했기에 정확한 아이템의 높이와 간격 처리가 필요했다. flex와 gap 같은 속성을 이용하기에는 한계가 있다고 판단하여, 별도의 gap 파라미터를 받아 paddingBottom 방식으로 처리했다.

```jsx
{
    items.map((item, index) => {
        const itemIndex = range.start + index;

        return (
            <div
                style={{
                    paddingBottom: itemIndex === items.length - 1 ? 0 : gap,
                    //...,
                }}
            >
                {renderIten(item, itemIndex)}
            </div>
        );
    });
}
```

단, 이는 `totalHeight`와 index를 계산할 때에도 함께 고려해야 함을 주의해야 한다!

```typescript
const rowHeight = itemHeight + gap;
```

<br/>

> 무한 스크롤과 어떻게 결합할 수 있을까?

- 스크롤과 가상 리스트의 관심사 분리를 위해 기존에 사용하던 `useInfiniteScroll` 훅을 그대로 사용했다.

```typescript
useInfiniteScroll({
    ref: scrollRef,
    disabled: !hasNextPage,
    onLoadMore: loadMore,
});
```

- 하단의 로딩 스피너를 노출하는 것은, 아이템과 동일하게 빈 가상 컨테이너 안에서 자신의 위치를 정확히 지정해줘야 했으므로 별도의 `footer` 파라미터를 받아 처리하는 방식을 택했다.

```typescript
interface VirtualizedListProps {
    footer?: {
        height: number;
        render: () => React.ReactElement;
    } | null;
}
```

- 그러나 Virtuso 같은 라이브러리의 경우 내부적으로 `distanceFromBottom`을 비교하여 onReachEnd 콜백을 인자로 받는다. 즉, 가상 리스트 컨테이너 안에서 무한 스크롤에 대한 관심사 처리도 함께 하는 것이다.

- tanstack-virtual과 같이 Headless로 제공하는 방향과 유사하다고 볼 수 있다. Virtuso처럼 하나의 라이브러리처럼 제공하는 것이 나을지, Headless로 훅처럼 제공하여 자유도를 높이는 게 나을지는 상황에 따라 다를 것이라고 생각한다. (개인적으로 나는 자유도가 높은 Headless 방식을 선호하는 편이다 @\_@;;)

<br/>

### 성능 테스트 및 결론

스크립트를 작성해 일반 방식과 가상화 방식의 성능을 비교해 보았다 ([measure-virtualization.mjs](./scripts/measure-virtualization.mjs))

![image](./image.png)

1. 아이템 수가 늘어날수록 DOM의 수가 유의미하게 감소한다
2. 따라서, DOM에 부착된 리스너나 동적으로 변하는 값이 있으면 DOM이 적을수록 FPS에 유리하다
3. 그러나 동적으로 높이를 계산해야 하는 경우, reLayout, reStyleCalc는 추가된다는 오버헤드가 존재한다

<br/>

> **☁️ 결론** <br/>
> 리스트 가상화는 결국 DOM을 줄임으로서 얻는 이점을 얻을 수 있는 방식이다. <br/>
> 아이템 자체가 많고, 각 아이템에 부착된 리스너/동적 변화값 등이 많아 이미 버벅이는 현상이 문제가 되는 상황이라면 이는 더 유의미한 효과를 만들어낼 수 있을 것이다. <br/>
> 그러나 아이템이 적거나, 이미 정적으로 FPS가 크게 낮지 않은 경우에는 오히려 관리 비용과 오버헤드가 발생하므로 항상 이득인 방식은 아닌 것으로 보인다.

<br/>
<br/>
