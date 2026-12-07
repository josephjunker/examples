
import { 
    type ArrayCollector_3_Export as ArrayCollector_3,
    collectArray_3_export as collectArray_3
 } from "./cps-mapping.mts";

import { suite } from "uvu";
import * as assert from "uvu/assert";

const test = suite("filtering");

// begin-snippet: mapper-or-filterer
type MapperOrFilterer_4<A, B, Final> = (
    a: A, 
    kSkip: () => Final, 
    kStep: (b: B) => Final
) => Final;
// end-snippet

export type MapperOrFilterer_4_Export<A, B, Final> = MapperOrFilterer_4<A, B, Final>;

// begin-snippet: cps-map-or-filter-array
function cpsMapOrFilterArray_4<A, B>(
    transformation: MapperOrFilterer_4<A, B, Array<B>>,
    collector: ArrayCollector_3<B>,
    arr: Array<A>
): Array<B> {
    let result: Array<B> = [];

    for (let i = 0; i < arr.length; i++) {
        result = transformation(arr[i]!, 
            // Our kSkip continuation skips further processing, "short-circuiting"
            // the processing rather than passing the current item forward
            () => result, 

            // Our kStep continuation continues to the next step of processing,
            // producing a collection that has the transformed item added
            transformed => collector(result, transformed));
    }

    return result;
}
// end-snippet

// begin-snippet: evens-4
const evens_4: MapperOrFilterer_4<number, number, Array<number>> =
    (item, kSkip, kNext) => item % 2 === 0 ? kNext(item) : kSkip();
// end-snippet

// begin-snippet: map-and-filter
function filter_4<A, Final>(
    fn: (a: A) => boolean
): MapperOrFilterer_4<A, A, Final> {
    return (item, kSkip, kNext) => fn(item) ? kNext(item) : kSkip();
}

function map_4<A, B, Final>(
    fn: (a: A) => B
): MapperOrFilterer_4<A, B, Final> {
    return (item, kSkip, kNext) => kNext(fn(item));
}

const odds_4: MapperOrFilterer_4<number, number, Array<number>> =
    filter_4((item: number) => item % 2 === 1);
// end-snippet

test("evens_4", () => {
    const result = cpsMapOrFilterArray_4(
        evens_4,
        collectArray_3,
        [1, 2, 3, 4, 5, 6]);

    assert.equal(result, [2, 4, 6]);
});

test("odds_4", () => {
    const result = cpsMapOrFilterArray_4(
        odds_4,
        collectArray_3,
        [1, 2, 3, 4, 5, 6]);

    assert.equal(result, [1, 3, 5]);
});

test("string lengths", () => {
    const result = cpsMapOrFilterArray_4(
        map_4<string, number, Array<number>>(str => str.length),
        collectArray_3,
        ["the", "quick", "brown", "fox"]);

    assert.equal(result, [3, 5, 5, 3]);
});

test.run();