import {
    type TerminatedExport as Terminated,
    isTerminatedExport as isTerminated,
    makeTerminatedExport as makeTerminated
} from "./terminated.mts";

import { suite } from "uvu";
import * as assert from "uvu/assert";

const test = suite("final");

// begin-snippet: consumer-and-transformation
type Consumer<Input, Final> = () => {
    step: (input: Input, state: Final) => Final | Terminated<Final>;
    done: (state: Final) => Final;
};

type Transformation<In, Out> = <Final>(next: Consumer<Out, Final>) => Consumer<In, Final>;
// end-snippet

export type ConsumerExport<A, B> = Consumer<A, B>;
export type TransformationExport<A, B> = Transformation<A, B>;

// begin-snippet: collection-polymorphism
function consumeArray<A, B, Final>(
    transformer: Transformation<A, B>,
    collector: Consumer<B, Final>,
    init: Final,
    arr: Array<A>
): Final {
    const pipeline = transformer(collector)();

    let result: Final = init;

    for (let i = 0; i < arr.length; i++) {
        const newResult = pipeline.step(arr[i]!, result);
        if (isTerminated(newResult)) return pipeline.done(newResult.value);

        result = newResult;
    }

    return pipeline.done(result);
}

function collectArray<A>(): Consumer<A, Array<A>> {
    return () => ({
        step: (item, state) => {
            state.push(item);
            return state;
        },
        done: (state) => state
    });
}

function collectSet<A>(): Consumer<A, Set<A>> {
    return () => ({
        step: (item, state) => {
            state.add(item);
            return state;
        },
        done: (state) => state
    });
}
// end-snippet

export const consumeArrayExport = consumeArray;
export const collectArrayExport = collectArray;
export const collectSetExport = collectSet;

// begin-snippet: map
function map<A, B>(fn: (a: A) => B): Transformation<A, B> {
    return function <Final>(next: Consumer<B, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            return {
                step: (input, state) => kNext.step(fn(input), state),
                done: (state) => kNext.done(state)
            };
        };
    };
}
// end-snippet

export const map_export = map;

// begin-snippet: collection-polymorphism-demo
const input = ["the", "quick", "brown", "fox"];
const pipeline = map((str: string) => str.length);

const asArray = consumeArray(pipeline, collectArray(), [], input);
const asSet = consumeArray(pipeline, collectSet(), new Set<number>(), input);
// end-snippet

test("polymorphism demo", () => {
    assert.equal(asArray, [3, 5, 5, 3]);
    assert.equal(asSet, new Set([3, 5]));
})

// begin-snippet: consume-iterator
function consumeIterator<A, B, Final>(
    transformer: Transformation<A, B>,
    collector: Consumer<B, Final>,
    init: Final,
    iter: IterableIterator<A>
): Final {
    const pipeline = transformer(collector)();

    let result: Final | Terminated<Final> = init;

    for (const item of iter) {
        result = pipeline.step(item, result);
        if (isTerminated(result)) break;
    }

    return pipeline.done(isTerminated(result) ? result.value : result);
}
// end-snippet

test("consumeIterator", () => {
    const result = consumeIterator(pipeline, collectArray(), [], [
        "the", "quick", "brown", "fox"
    ].values());

    assert.equal(result, [3, 5, 5, 3]);
});

function partitionBy<A, B>(testFn: (a: A) => B): Transformation<A, Array<A>> {
    return function <Final>(next: Consumer<Array<A>, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            let firstCall = true;
            let lastValue: B;
            let buffer: Array<A> = [];

            return {
                step: (item, state) => {
                    if (firstCall) {
                        firstCall = false;
                        lastValue = testFn(item);
                        buffer.push(item);

                        return state;
                    }

                    const currentValue = testFn(item);

                    if (currentValue === lastValue) {
                        buffer.push(item);
                        return state;
                    } else {
                        const oldBuffer = buffer;
                        buffer = [item];
                        lastValue = currentValue;

                        return kNext.step(oldBuffer, state);
                    }
                },
                done: (final) => {
                    const newFinal = kNext.step(buffer, final);
                    return kNext.done(isTerminated(newFinal) ? newFinal.value : newFinal);
                }
            };
        };
    }
}

export const partitionByExport = partitionBy;

export function take<A>(count: number): Transformation<A, A> {
    return function <Final>(next: Consumer<A, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            let taken = 0;

            return {
                step: (input, state) => {
                    taken++;

                    return taken <= count ?
                        kNext.step(input, state) :
                        makeTerminated(state);
                },
                done: (state) => kNext.done(state)
            };
        };
    }
}

export function filter<A>(fn: (a: A) => boolean): Transformation<A, A> {
    return function <Final>(next: Consumer<A, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            return {
                step: (input, state) => fn(input) ? kNext.step(input, state) : state,
                done: (state) => kNext.done(state)
            };
        };
    };
}

test.run();