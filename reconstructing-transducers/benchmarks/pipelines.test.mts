import * as fc from "fast-check";
import { test } from "uvu";
import * as assert from "uvu/assert";

import { iterablePipeline, transducerPipeline } from "./pipelines.mts";

// begin-snippet: pipeline-equivalence
test("equivalence", () => {
    fc.assert(
        fc.property(
            fc.nat(10),
            fc.nat(1000),
            (step, count) => {
                assert.equal(
                    iterablePipeline(step, count),
                    transducerPipeline(step, count))
            }));
});
// end-snippet

test.run();