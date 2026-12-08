
import { suite } from "uvu";
import * as assert from "uvu/assert";

const test = suite("cps-mapping");

// begin-snippet: map-array-1
function mapArray_1<A, B>(
    fn: (a: A) => B,
    arr: Array<A>): Array<B> {

    const result: Array<B> = [];
    const item = arr[0]!;

    const mapped = fn(item);

    result.push(mapped);
    return result;
}

mapArray_1((x) => x * 2, [1]);
// result is [2]
// end-snippet

test("mapArray_1", () => {
    assert.equal(
        mapArray_1((x) => x * 2, [1]),
        [2]);
});

// begin-snippet: mapper-2
// `k` is the new continuation
type Mapper_2<A, B, Final> = (a: A, k: (b: B) => Final) => Final;
// end-snippet

// begin-snippet: cps-mapping-1
type ArrayCollector_2<A> = (a: A) => Array<A>;

function cpsMapArray_2<A, B>(
    mapper: Mapper_2<A, B, Array<B>>,
    collector: ArrayCollector_2<B>,
    arr: Array<A>
): Array<B> {
    const result: Array<B> = [];
    const item = arr[0]!;

    return mapper(item, transformed =>
        collector(transformed));
}

function collectArray_2<A>(
    item: A
): Array<A> {
    return [item];
}

cpsMapArray_2(

    // our mapping function passes its result to `k`
    (x, k) => k(x * 2),

    collectArray_2,
    [1]);
// result is [2]
// end-snippet

test("cpsMapArray_2", () => {
    assert.equal(
        cpsMapArray_2(
            (x, k) => k(x * 2),
            collectArray_2,
            [1]),
        [2]);
})

// begin-snippet: collect-array-3
function collectArray_3<A>(
    arr: Array<A>,
    item: A
): Array<A> {
    return [...arr, item];
}
// end-snippet

export const collectArray_3_export = collectArray_3;

// begin-snippet: array-collector-3
type ArrayCollector_3<A> = (arr: Array<A>, item: A) => Array<A>;
// end-snippet

export type ArrayCollector_3_Export<A> = ArrayCollector_3<A>;

// begin-snippet: cps-map-array-3
function cpsMapArray_3<A, B>(
    transformation: Mapper_2<A, B, Array<B>>,
    collector: ArrayCollector_3<B>,
    arr: Array<A>
): Array<B> {
    let result: Array<B> = [];

    for (let i = 0; i < arr.length; i++) {
        result = transformation(arr[i]!, transformed => collector(result, transformed));
    }

    return result;
}
// end-snippet

test("cpsMapArray_3", () => {
    assert.equal(
        cpsMapArray_3(
            (x, k) => k(x * 2),
            collectArray_3,
            [1, 2, 3, 4]),
        [2, 4, 6, 8]);
})

test.run();