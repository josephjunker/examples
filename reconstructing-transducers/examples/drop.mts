import { fromArray, toArray } from "./concurrent.mts";
import {
    type TransformationExport as Transformation,
    type ConsumerExport as Consumer,
    transform_export as transform
} from "./everything.mts";

import * as assert from "uvu/assert";

export function drop<A>(count: number): Transformation<A, A> {
    return function <Final>(next: Consumer<A, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            let dropped = 0;

            return {
                step: (input) => {
                    dropped++;

                    return dropped > count ?
                        kNext.step(input) :
                        false;
                },
                done: kNext.done
            };
        };
    }
}

assert.equal(
    transform(
        fromArray([1, 2, 3, 4, 5]),
        drop(3),
        toArray()
    ),
    [4, 5]);