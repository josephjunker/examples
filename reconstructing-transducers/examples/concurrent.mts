import { 
    type TransformationExport as Transformation,
    type ConsumerExport as Consumer,
    type ProducerExport as Producer,
    transform_export as transform,
    take_export as take
} from "./everything.mts";

import { drop } from "./drop.mts";

import * as assert from "uvu/assert";

// begin-snippet: accumulator-filter
function accumulatorFilter<A, Acc>(
    fn: <T>(
        acc: Acc, 
        input: A, 
        k: (keep: boolean, acc: Acc) => T) => T,
    acc: Acc,
): Transformation<A, A> {
    return function <Final>(
        next: Consumer<A, Final>,
    ): Consumer<A, Final> {
        return () => {
            const k = next();

            let currentAcc = acc;
            let currentKeep: boolean;

            // The continuation function that will be passed 
            // to the filtering function, allowing it to return 
            // both a boolean and a new accumulator without 
            // boxing.
            function accept(keep: boolean, acc: Acc) {
                currentAcc = acc;
                currentKeep = keep;
            }

            return {
                step: (input: A) => {
                    fn(currentAcc, input, accept);

                    // Only pass the value forward if it wasn't
                    // filtered out.
                    if (currentKeep) return k.step(input);

                    return false;
                },
                done: k.done,
            };
        };
    };
}
// end-snippet

const input = [
    "cat",
    "dog",
    "crow",
    "ferret",
    "rat",
    "marmot",
    "wombat",
    "beaver",
    "camel"
]

export function toArray<T>(): Consumer<T, Array<T>> {
    const result: Array<T> = [];

    return () => ({
        step: (input: T) => {
            result.push(input);
            return false;
        },
        done: () => result,
    });
}

export function fromArray<A>(arr: Array<A>): Producer<A> {
    return () => {
        let index = -1;

        return (value, done) => {
            index++;
            if (index >= arr.length) return done();
            return value(arr[index]!);
        };
    };
}

// begin-snippet: accumulator-filter-usage
const accResult = transform(
    fromArray(input),
    accumulatorFilter((acc, item, k) => {
        if (item.length >= 6) {
            acc.longCount++;
            return k(acc.longCount <= 3, acc);
        } else {
            acc.shortCount++;
            return k(acc.shortCount > 2, acc);
        }
    }, {
        longCount: 0,
        shortCount: 0
    }),
    toArray()
);
// end-snippet

assert.equal(accResult, [
    "crow",
    "ferret",
    "rat",
    "marmot",
    "wombat",
    "camel"
]);

// begin-snippet: forkJoin
export function forkJoin<In, Out>(
    fn: (t: In) => boolean,
    branches: {
        truePath: Transformation<In, Out>;
        falsePath: Transformation<In, Out>;
    },
): Transformation<In, Out> {
    const yes = branches.truePath;
    const no = branches.falsePath;

    return function <Final>(next: Consumer<Out, Final>): Consumer<In, Final> {
        return () => {
            const kNext = next();

            // We only want to call `done` on each branch
            // once, so we need to track it.
            let isYesDone = false;
            let isNoDone = false;

            let downstreamTerminated = false;

            // Construct the processes for the true and false
            // branches. They both share `kNext.step` as their
            // next step, which will cause their outputs to
            // be joined in sequence. Their `done` logic
            // is a stub, allowing forkJoin to intercept and
            // control when the following non-branched logic
            // is completed.
            const kYes = yes(() => ({
                step: (out) => {
                    const isDone = kNext.step(out);
                    if (isDone) downstreamTerminated = true;
                    return isDone;
                },
                done: () => void undefined,
            }))();

            const kNo = no(() => ({
                step: (out) => {
                    const isDone = kNext.step(out);
                    if (isDone) downstreamTerminated = true;
                    return isDone;
                },
                done: () => void undefined,
            }))();

            // We also only want to call `done` once per branch
            let yesDone = false;
            let noDone = false;

            // Tracking to help us choose which branch should
            // be flushed first, if neither terminates 
            // internally.
            let sawYesLast = true;

            return {
                step: (input: In) => {
                    if (fn(input)) {
                        if (!isYesDone) {
                            sawYesLast = true;
                            isYesDone = kYes.step(input);

                            if (isYesDone) {
                                yesDone = true;
                                kYes.done();
                            }
                        }
                        return downstreamTerminated || (isYesDone && isNoDone);
                    } else {
                        if (!isNoDone) {
                            sawYesLast = false;
                            isNoDone = kNo.step(input);

                            if (isNoDone) {
                                noDone = true;
                                kNo.done();
                            }
                        }
                        return downstreamTerminated || (isYesDone && isNoDone);
                    }
                },
                done: () => {
                    if (sawYesLast) {
                        if (!noDone) kNo.done();
                        if (!yesDone) kYes.done();
                    } else {
                        if (!yesDone) kYes.done();
                        if (!noDone) kNo.done();
                    }
                    return kNext.done();
                },
            };
        };
    };
}
// end-snippet

// begin-snippet: forkJoin-usage
const concurrentResult = transform(
    fromArray(input),
    forkJoin(
        (input: string) => input.length >= 6,
        {
            truePath: take(3),
            falsePath: drop(2)
        }
    ),
    toArray()
);
// end-snippet

assert.equal(concurrentResult, [
    "crow",
    "ferret",
    "rat",
    "marmot",
    "wombat",
    "camel"
]);