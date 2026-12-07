
import { PipelineClass as Pipeline } from "./pipeline.mts";
import { 
    type TerminatedExport as Terminated,
    isTerminatedExport as isTerminated
 } from "./terminated.mts";
import {
    type TransformationExport as Transformation,
    consumeArrayExport as consumeArray,
    collectArrayExport as collectArray,
    collectSetExport as collectSet,
    map_export as map,
    partitionByExport as partitionBy,
    take,
    filter
} from "./final.mts";

import { suite } from "uvu";
import * as assert from "uvu/assert";

const test = suite("motivation");

// begin-snippet: pipeline_1
const pipeline_1 = Pipeline
    .start(map((str: string) => str.split(" ")))
    .into(partitionBy((str) => str.length))
    .into(take(3))
    .into(map((arr) => arr.length))
    .end();
// end-snippet

function transformArray<A, B>(
    transformation: Transformation<A, B>,
    inputArray: Array<A>,
): Array<B> {
    return consumeArray(transformation, collectArray(), [], inputArray);
}

const inputArray = ["a b c", "cd ef gh", "a", "b c", "d e", "f g", "a", "b", "c"];

// begin-snippet: arrayResult-1
const arrayResult_1: Array<number> = transformArray(pipeline_1, inputArray);
// end-snippet

test("arrayResult_1", () => {
    assert.equal(
        arrayResult_1,
        [2, 1, 3]);
});

const inputIterable = inputArray.values();

// Yeah, this is much worse than anything shown in this post.
// It will get better in part 2.
function* transformIterable<A, B>(
    transformation: Transformation<A, B>,
    input: IterableIterator<A>
): IterableIterator<B> {
    let result: Array<B> | Terminated<Array<B>> = []

    const consumer = transformation(() => ({
        step: (b: B, state: Array<B>) => {
            state.push(b);
            return state;
        },
        done: (state: Array<B>) => state
    }))();

    for (const item of input) {
        result = consumer.step(item, result);

        if (isTerminated(result)) {
            while (result.value.length) {
                yield result.value.shift()!;
            }
            break;
        } else {
            while (result.length) {
                yield result.shift()!;
                break;
            }
        }
    }

    const buffer = consumer.done([]);

    for (const item of buffer) yield item;
}

// begin-snippet: iterableResult-1
const iterableResult_1: IterableIterator<number> = 
    transformIterable(pipeline_1, inputIterable);
// end-snippet

test("iterableResult_1", () => {
    assert.equal(
        [...iterableResult_1],
        [2, 1, 3]);
});

// begin-snippet: array-to-set
const setResult_1: Set<number> = consumeArray(
    pipeline_1,
    collectSet(),
    new Set(),
    inputArray
);
// end-snippet

test("setResult_1", () => {
    assert.equal(
        setResult_1,
        new Set([2, 1, 3]));
});

// begin-snippet: iterable-map-filter
function* map_iterable<A, B>(
    fn: (a: A) => B, input: IterableIterator<A>): IterableIterator<B> {

    for (const value of input) {
        yield fn(value);
    }
}

function* filter_iterable<A>(
    fn: (a: A) => boolean, input: IterableIterator<A>): IterableIterator<A> {

    for (const value of input) {
        if (fn(value)) yield value;
    }
}
// end-snippet

// begin-snippet: iterable-vs-transducer
function viaTransducer(input: Array<number>): Array<number> {
    return transformArray(
        Pipeline.start(map(((x: number) => x * x)))
            .into(filter(x => x % 2 === 0))
            .end(),
        input);
}

function viaIterable(input: IterableIterator<number>): Array<number> {
    return [...filter_iterable(x => x % 2 === 0,
        map_iterable(x => x * x, input))];
}
// end-snippet

test("viaTransducer", () => {
    assert.equal(
        viaTransducer([1, 2, 3, 4]),
        [4, 16]);
});

test("viaIterable", () => {
    assert.equal(
        viaIterable([1, 2, 3, 4].values()),
        [4, 16]);
});

test.run();