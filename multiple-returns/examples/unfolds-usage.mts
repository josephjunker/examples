import { test } from "uvu";
import * as assert from "uvu/assert";
import { 
    unfoldBoxedExport as unfold,
    unfoldUnboxedExport as unfoldUnboxed } from "./unfolds.mts";

// begin-snippet: two-through-ten-boxed
const twoThroughTen = unfold(1, (seed) => seed < 6 ? {
    seed: seed + 1,
    result: seed * 2
} : undefined);

// result is [2, 4, 6, 8, 10]
// end-snippet

test("twoThroughTen", () => {
    assert.equal(twoThroughTen, [2, 4, 6, 8, 10]);
});

// begin-snippet: two-through-ten-again
const twoThroughTenAgain = unfoldUnboxed<number, number>(1, 
    (seed, step, end) => seed < 6 ? step(seed + 1, seed * 2) : end());

// result is [2, 4, 6, 8, 10]
// end-snippet

test("twoThroughTenAgain", () => {
    assert.equal(twoThroughTenAgain, [2, 4, 6, 8, 10]);
});

test.run();