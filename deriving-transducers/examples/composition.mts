import { 
    type TerminatedExport as Terminated,
    isTerminatedExport as isTerminated
} from "./terminated.mts";

import { suite } from "uvu";
import * as assert from "uvu/assert";

const test = suite("composition");

// begin-snippet: consumer
type Consumer_7<Input, Final> = () => {
    step: (input: Input, kSkip: () => Final) => Final | Terminated<Final>;
    done: (final: Final) => Final;
};
// end-snippet

export type Consumer_7_Export<A, B> = Consumer_7<A, B>;

// begin-snippet: transformation
type Transformation_7<Input, Output, Final> = (
    next: Consumer_7<Output, Final>
) => Consumer_7<Input, Final>;
// end-snippet

export type Transformation_7_Export<A, B, Final> = Transformation_7<A, B, Final>;

// begin-snippet: full-pipeline
function map_7<A, B, Final>(fn: (a: A) => B): Transformation_7<A, B, Final> {
    return function (next: Consumer_7<B, Final>): Consumer_7<A, Final> {
        return () => { 
            const kNext = next();

            return {
                step: (input, kSkip) => kNext.step(fn(input), kSkip),
                done: (final) => kNext.done(final)
            };
        }
    };
}

function filter_7<A, Final>(fn: (a: A) => boolean): Transformation_7<A, A, Final> {
    return function (next: Consumer_7<A, Final>): Consumer_7<A, Final> {
        return () => { 
            const kNext = next();

            return {
                step: (input, kSkip) => fn(input) ? kNext.step(input, kSkip) : kSkip(),
                done: (final) => kNext.done(final)
            };
        };
    };
}

// Given an array of strings, return the lengths of the even-length strings
const pipeline: Transformation_7<string, number, Array<number>> =
    (next) => 
        map_7<string, number, Array<number>>(s => s.length)(
            filter_7<number, Array<number>>(n => n % 2 === 0)(next));

// Create a consumer which has no "next step"
function collectArray_7<A>(): Consumer_7<A, Array<A>> {
    return () => ({
        step: (item: A, kSkip: () => Array<A>) => {
            // Get the current state; we have no "next step"
            const final = kSkip();
            final.push(item);
            return final;
        },
        done: (final) => final
    });
}

function transformArray_7<A, B>(
    transformer: Transformation_7<A, B, Array<B>>,
    collector: Consumer_7<B, Array<B>>,
    arr: Array<A>
): Array<B> {
    const pipeline = transformer(collector)();

    let result: Array<B> = [];

    for (let i = 0; i < arr.length; i++) {
        const newResult = pipeline.step(arr[i]!, 
            () => result);
        
        if (isTerminated(newResult)) return pipeline.done(newResult.value);

        result = newResult;
    }

    return pipeline.done(result);
}

const evens = transformArray_7(
    pipeline,
    collectArray_7(),
    ["the", "quick", "brown", "fox", "jumped"]);
// end-snippet

test("evens", () => {
    assert.equal(evens, [6]);
});

// begin-snippet: partition-by-7
function partitionBy_7<A, B, Final>(
    testFn: (a: A) => B): Transformation_7<A, Array<A>, Final> {

    return function (next: Consumer_7<Array<A>, Final>): Consumer_7<A, Final> {
        return () => {
            const kNext = next();

            let isDone = false;
            let firstCall = true;
            let lastValue: B;
            let buffer: Array<A> = [];

            return {
                step: (item, kSkip) => {
                    if (firstCall) {
                        firstCall = false;
                        lastValue = testFn(item);
                        buffer.push(item);

                        return kSkip();
                    }

                    const currentValue = testFn(item);

                    if (currentValue === lastValue) {
                        buffer.push(item);
                        return kSkip();
                    } else {
                        const oldBuffer = buffer;
                        buffer = [item];
                        lastValue = currentValue;

                        const result = kNext.step(oldBuffer, kSkip);

                        if (isTerminated(result)) isDone = true;

                        return result;
                    }
                },
                done: (final) => {
                    if (isDone) {
                        return kNext.done(final);
                    } else {
                        const newFinal = kNext.step(buffer, () => final);
                        return kNext.done(
                            isTerminated(newFinal) ? newFinal.value : newFinal);
                    }
                }
            };
        };
    };
}
// end-snippet

test("partitioned", () => {
    const partitioned = transformArray_7(
        partitionBy_7<number, boolean, Array<Array<number>>>
            ((n: number) => n % 2 === 0), 
        collectArray_7(),
        [1, 3, 5, 2, 7, 4, 6, 9]);

    assert.equal(
        partitioned,
        [
            [1, 3, 5],
            [2],
            [7], 
            [4, 6], 
            [9]
        ]);
})

test.run();