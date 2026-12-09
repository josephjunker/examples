import type { MapperOrFilterer_4_Export as MapperOrFilterer_4 } from "./filtering.mts";
import { 
    type TerminatedExport as Terminated,
    isTerminatedExport as isTerminated,
    makeTerminatedExport as makeTerminated
} from "./terminated.mts";
import { 
    type ArrayCollector_3_Export as ArrayCollector_3,
    collectArray_3_export as collectArray_3
} from "./cps-mapping.mts";

import { suite } from "uvu";
import * as assert from "uvu/assert";

const test = suite("stateful");

// begin-snippet: taking-bad
function taking_bad_5<A, Final>(n: number): MapperOrFilterer_4<A, A, Final> {
    let count = 0;
    return (item, kSkip, kNext) => {
        count++;
        if (count <= n) {
            return kNext(item);
        } else {
            return kSkip();
        }
    };
}
// end-snippet

// begin-snippet: transformation-5
type Transformation_5<A, B, Final> = () => (
    a: A, 
    kSkip: () => Final,
    kStep: (b: B) => Final | Terminated<Final>) => Final | Terminated<Final>;
// end-snippet

export type Transformation_5_Export<A, B, Final> = Transformation_5<A, B, Final>;

// begin-snippet: take
function take_5<A, Final>(n: number): Transformation_5<A, A, Final> {
    return function () {
        let count = 0;

        return (item, kSkip, kNext) => {
            count++;
            if (count <= n) {
                return kNext(item);
            } else {
                const result = kSkip();
                return isTerminated(result) ? result : makeTerminated(result);
            }
        }
    };
}
// end-snippet

// begin-snippet: transform-array-5
function transformArray_5<A, B>(
    transformation: Transformation_5<A, B, Array<B>>,
    collector: ArrayCollector_3<B>,
    arr: Array<A>
): Array<B> {
    let result: Array<B> = [];

    const transform = transformation();

    for (let i = 0; i < arr.length; i++) {
        const newResult = transform(arr[i]!, 
            () => result, 
            transformed => collector(
                result,
                transformed));
        
        if (isTerminated(newResult)) return newResult.value;

        result = newResult;
    }

    return isTerminated(result) ? result.value : result;
}
// end-snippet

test("take_5", () => {
    const result = transformArray_5(
        take_5<number, Array<number>>(3), 
        collectArray_3, 
        [1, 2, 3, 4, 5, 6]);

    assert.equal(result, [1, 2, 3]);
});


test("state does not leak", () => {
    const transform = take_5<number, Array<number>>(3);

    const result_1 = transformArray_5(
        transform,
        collectArray_3, 
        [1, 2, 3, 4, 5, 6]);

    assert.equal(result_1, [1, 2, 3]);

    const result_2 = transformArray_5(
        transform,
        collectArray_3, 
        [4, 5, 6, 7, 8, 9]);

    assert.equal(result_2, [4, 5, 6]);
});


test.run();