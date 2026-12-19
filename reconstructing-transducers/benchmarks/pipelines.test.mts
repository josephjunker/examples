import * as fc from "fast-check";
import { test } from "uvu";
import * as assert from "uvu/assert";

import { iterablePipeline_1, transducerPipeline_1 } from "./pipelines.mts";

test("equivalence", () => {
    fc.assert(
        fc.property(
            fc.nat(10).map(x => x + 1),
            fc.nat(1000),
            (step, count) => {
                assert.equal(
                    iterablePipeline_1(step, count),
                    transducerPipeline_1(step, count))
            }));
});

test.run();