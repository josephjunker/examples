import { 
    type TransformationExport as Transformation,
    type ConsumerExport as Consumer,
    type ProducerExport as Producer,
    transform_export as transform,
    take_export as take
} from "./everything.mts";

import { drop } from "./drop.mts";

// begin-snippet: accumulator-filter
function accumulatorFilter<A, Acc>(
    fn: <T>(acc: Acc, input: A, k: (keep: boolean, acc: Acc) => T) => T,
    acc: Acc,
): Transformation<A, A> {
    return function <Final>(
        next: Consumer<A, Final>,
    ): Consumer<A, Final> {
        return () => {
            const k = next();

            let currentAcc = acc;
            let currentKeep: boolean;

            function accept(keep: boolean, acc: Acc) {
                currentAcc = acc;
                currentKeep = keep;
            }

            return {
                step: (input: A) => {
                    fn(currentAcc, input, accept);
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
transform(
    fromArray(input),
    accumulatorFilter((acc, item, k) => {
        if (item.length >= 6) {
            acc.longCount++;
            return k(acc.longCount <= 3, acc);
        } else {
            acc.shortCount++;
            return k(acc.longCount >= 2, acc);
        }
    }, {
        longCount: 0,
        shortCount: 0
    }),
    toArray()
);
// end-snippet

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

    return function <Final>(
        next: Consumer<Out, Final>,
    ): Consumer<In, Final> {
        return () => {
            const kNext = next();

            let isYesDone = false;
            let isNoDone = false;

            const kYes = yes(() => kNext)();
            const kNo = no(() => kNext)();

            return {
                step: (input: In) => {
                    if (fn(input)) {
                        if (!isYesDone) {
                            isYesDone = kYes.step(input);
                        }
                        return isYesDone && isNoDone;
                    } else {
                        if (!isNoDone) {
                            isNoDone = kNo.step(input);
                        }
                        return isYesDone && isNoDone;
                    }
                },
                done: kNext.done,
            };
        };
    };
}
// end-snippet

// begin-snippet: forkJoin-usage
transform(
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