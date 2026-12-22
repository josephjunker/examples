import * as assert from "uvu/assert";

// begin-snippet: recap-signature
type Consumer_1<Input, Final> = () => {
    step: (input: Input, state: Final) => Final | Terminated<Final>;
    done: (state: Final) => Final;
};

type Transformation_1<In, Out> = <Final>(next: Consumer_1<Out, Final>) => Consumer_1<In, Final>;
// end-snippet

export type ConsumerExport<Input, Final> = Consumer_1<Input, Final>;
export type TransformationExport<In, Out> = Transformation_1<In, Out>;

// begin-snippet: terminated
const tag = "magic string unlikely to ever occur elsewhere in practice" as const;

type Terminated<T> = { tag: typeof tag; value: T };

function makeTerminated<T>(value: T): Terminated<T> {
    return { tag, value };
}

function isTerminated<T>(value: T | Terminated<T>): value is Terminated<T> {
    return value && (value as Terminated<T>).tag === tag;
}
// end-snippet

export const isTerminatedExport = isTerminated;

// begin-snippet: nested
const nested: Transformation_1<string, number> = next => {
    return map((str: string) => str.length)
        (filter((n: number) => n % 2 === 0)(
            map((n: number) => n * 5)(
                take<number>(5)(next))));
};
// end-snippet

// begin-snippet: take
export function take<A>(count: number): Transformation_1<A, A> {
    return function <Final>(next: Consumer_1<A, Final>): Consumer_1<A, Final> {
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
// end-snippet

export function filter<A>(fn: (a: A) => boolean): Transformation_1<A, A> {
    return function <Final>(next: Consumer_1<A, Final>): Consumer_1<A, Final> {
        return () => {
            const kNext = next();

            return {
                step: (input, state) => fn(input) ? kNext.step(input, state) : state,
                done: (state) => kNext.done(state)
            };
        };
    };
}

function map<A, B>(fn: (a: A) => B): Transformation_1<A, B> {
    return function <Final>(next: Consumer_1<B, Final>): Consumer_1<A, Final> {
        return () => {
            const kNext = next();

            return {
                step: (input, state) => kNext.step(fn(input), state),
                done: (state) => kNext.done(state)
            };
        };
    };
}

class Pipeline<In, Out> {
    private readonly transformation: Transformation_1<In, Out>;

    private constructor(transformation: Transformation_1<In, Out>) {
        this.transformation = transformation;
    }

    public static start<In, Out>(
        transformation: Transformation_1<In, Out>,
    ): Pipeline<In, Out> {
        return new Pipeline(transformation);
    }

    public into<NewOut>(
        transformation: Transformation_1<Out, NewOut>,
    ): Pipeline<In, NewOut> {
        return new Pipeline((consumer) =>
            this.transformation(transformation(consumer)),
        );
    }

    public end(): Transformation_1<In, Out> {
        return this.transformation;
    }
}

// begin-snippet: linear
const linear = Pipeline
    .start(map((str: string) => str.length))
    .into(filter(n => n % 2 === 0))
    .into(map(n => n * 5))
    .into(take(5))
    .end()
// end-snippet

// begin-snippet: consume-array
function consumeArray<A, B, Final>(
    transformer: Transformation_1<A, B>,
    collector: Consumer_1<B, Final>,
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
// end-snippet

// begin-snippet: collect-set
function collectSet<A>(): Consumer_1<A, Set<A>> {
    return () => ({
        step: (item, state) => {
            state.add(item);
            return state;
        },
        done: (state) => state
    });
}
// end-snippet

const inputArray = ["aaaa", "bbbbb", "cc", "dddddddd"];

// begin-snippet: loud-short-strings
const loudShortStrings = consumeArray(
    Pipeline
        .start(filter((str: string) => str.length < 5))
        .into(map(str => str.toLocaleUpperCase()))
        .end(),
    collectSet(),
    new Set<string>(),
    inputArray);
// end-snippet

assert.equal(loudShortStrings, new Set(["AAAA", "CC"]));

// begin-snippet: double
function double<A>(): Transformation_1<A, A> {
    return function <Final>(next: Consumer_1<A, Final>): Consumer_1<A, Final> {
        return () => {
            const kNext = next();

            return {
                step: (input, state) => {
                    const newState = kNext.step(input, state);
                    if (isTerminated(newState)) return newState;
                    return kNext.step(input, newState); // Note this line
                },
                done: kNext.done
            };
        };
    };
}
// end-snippet

function collectArray<A>(): Consumer_1<A, Array<A>> {
    return () => ({
        step: (item, state) => {
            state.push(item);
            return state;
        },
        done: (state) => state
    });
}

const doubledSet = consumeArray(
    double(),
    collectSet(),
    new Set<number>(),
    [1, 2, 3]
);

assert.equal(doubledSet, new Set([1, 2, 3]))

const doubledArray = consumeArray(
    double(),
    collectArray(),
    [],
    [1, 2, 3]
);

assert.equal(doubledArray, [1, 1, 2, 2, 3, 3]);