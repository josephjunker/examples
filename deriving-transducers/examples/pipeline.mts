import {
    type TransformationExport as Transformation,
    type ConsumerExport as Consumer,
    map_export as map,
    filter,
    take,
    consumeArrayExport as consumeArray,
    collectArrayExport as collectArray
} from "./final.mts";

import { suite } from "uvu";
import * as assert from "uvu/assert";

const test = suite("pipeline");

// begin-snippet: pipeline-definition
class Pipeline<In, Out> {
    private readonly transformation: Transformation<In, Out>;

    private constructor(transformation: Transformation<In, Out>) {
        this.transformation = transformation;
    }

    public static start<In, Out>(
        transformation: Transformation<In, Out>,
    ): Pipeline<In, Out> {
        return new Pipeline(transformation);
    }

    public into<NewOut>(
        transformation: Transformation<Out, NewOut>,
    ): Pipeline<In, NewOut> {
        return new Pipeline((consumer) =>
            this.transformation(transformation(consumer)),
        );
    }

    public end(): Transformation<In, Out> {
        return this.transformation;
    }
}
// end-snippet

export const PipelineClass = Pipeline;

// begin-snippet: nested-example
const nested: Transformation<string, number> = next => {
    return map((str: string) => str.length)
        (filter((n: number) => n % 2 === 0)(
            map((n: number) => n * 5)(
                take<number>(5)(next))));
}
// end-snippet

// begin-snippet: better-nested
const linear = Pipeline
    .start(map((str: string) => str.length))
    .into(filter(n => n % 2 === 0))
    .into(map(n => n * 5))
    .into(take(5))
    .end()
// end-snippet

const input = [
    "a",
    "bb",
    "ccc",
    "dddd",
    "a",
    "bb",
    "ccc",
    "dddd",
    "a",
    "bb",
    "ccc",
    "dddd",
    "a",
    "bb",
    "ccc",
    "dddd",
    "a",
    "bb",
    "ccc",
    "dddd",
];

const output = [10, 20, 10, 20, 10];

test("nested", () => {
    assert.equal(
        consumeArray(nested, collectArray(), [], input),
        output);
});

test("linear", () => {
    assert.equal(
        consumeArray(linear, collectArray(), [], input),
        output);
});

test.run();