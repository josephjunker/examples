import { fromArray, toArray } from "./everything.mts";
import {
    transform_export as transform
} from "./everything.mts";
import * as assert from "uvu/assert";
import { drop } from "./drop.mts";

assert.equal(
    transform(
        fromArray([1, 2, 3, 4, 5]),
        drop(3),
        toArray()
    ),
    [4, 5]);