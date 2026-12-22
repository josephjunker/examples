import * as assert from "uvu/assert";

// begin-snippet: consumer-2
type Terminated_2 = { tag: "Terminated" }

type Consumer_2<Input, Final> = () => {
    step: (input: Input) => undefined | Terminated_2;
    done: () => Final;
};
// end-snippet

// begin-snippet: consumer
type Consumer<StepInput, FinalResult> = () => {
    // Returns true if the caller should stop providing values
    step: (input: StepInput) => boolean;
    done: () => FinalResult;
};
// end-snippet: consumer

type Transformation<In, Out> = <Final>(
    next: Consumer<Out, Final>,
) => Consumer<In, Final>;

export type TransformationExport<In, Out> = Transformation<In, Out>;
export type ConsumerExport<StepInput, FinalResult> = Consumer<StepInput, FinalResult>;

export type Collector<In, Final> = () => Consumer<In, Final>;

// begin-snippet: producer
type Producer<A> = () => <T>(value: (t: A) => T, setDone: () => T) => T;

function transform<In, Out, Final>(
    source: Producer<In>,
    transformation: Transformation<In, Out>,
    sink: Consumer<Out, Final>,
): Final {
    const getter = source();
    const k = transformation(sink)();

    let isDone = false;
    let produced: In;

    let done = () => {
        isDone = true;
        return undefined;
    };

    function step(value: In) {
        produced = value;
        return undefined;
    }

    while (true) {
        getter(step, done);
        if (isDone) break;
        isDone = k.step(produced!);
        if (isDone) break;
    }

    return k.done();
}
// end-snippet: producer

export type ProducerExport<A> = Producer<A>;
export const transform_export = transform;

// begin-snippet: fromIterable
function fromIterable<A>(iter: Iterable<A>): Producer<A> {
    return () => {
        const iterator = iter[Symbol.iterator]();

        return (value, done) => {
            const result = iterator.next();

            if (!result.done) return value(result.value);
            return done();
        };
    };
}
// end-snippet

export function map<A, B>(fn: (a: A) => B): Transformation<A, B> {
    return function <Final>(
        next: Consumer<B, Final>,
    ): Consumer<A, Final> {
        return () => {
            const k = next();

            return {
                step: (input: A) => k.step(fn(input)),
                done: k.done,
            };
        };
    };
}

export function filter<T>(fn: (t: T) => boolean) {
    return function <Final>(
        next: Consumer<T, Final>,
    ): Consumer<T, Final> {
        return () => {
            const k = next();

            return {
                step: (input: T) => (fn(input) ? k.step(input) : false),
                done: k.done,
            };
        };
    };
}

// begin-snippet: count
export function count(start: number, step: number): Producer<number> {
    return () => {
        let current = start;

        return (value, done) => {
            const result = value(current);
            current += step;
            return result;
        }
    }
}
// end-snippet

export class Pipeline<In, Out> {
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
        return new Pipeline((consumerFactory) =>
            this.transformation(transformation(consumerFactory)),
        );
    }

    public end(): Transformation<In, Out> {
        return this.transformation;
    }
}

export function collectArray<T>(): Consumer<T, Array<T>> {
    const result: Array<T> = [];

    return () => ({
        step: (input: T) => {
            result.push(input);
            return false;
        },
        done: () => result,
    });
}

// begin-snippet: post-changes
function collectSet<A>(): Consumer<A, Set<A>> {
    return () => {
        const state = new Set<A>();

        return {
            step: (item) => {
                state.add(item);
                return false;
            },
            done: () => state
        };
    };
}

function take<A>(count: number): Transformation<A, A> {
    return function <Final>(next: Consumer<A, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            let taken = 0;

            return {
                step: (input) => {
                    taken++;

                    return taken <= count ?
                        kNext.step(input) || taken === count :
                        true;
                },
                done: kNext.done
            };
        };
    }
}

function double<A>(times: number): Transformation<A, A> {
    return function <Final>(next: Consumer<A, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            return {
                step: (input) => {
                    const isDone = kNext.step(input);
                    return isDone ? true : kNext.step(input);
                },
                done: kNext.done
            };
        };
    };
}

function consumeArray<A, B, Final>(
    transformer: Transformation<A, B>,
    collector: Consumer<B, Final>,

    // We used to have an argument for initial state here,
    // but we no longer need it. The initial state lives
    // inside the collector.

    arr: Array<A>
): Final {
    const pipeline = transformer(collector)();

    for (let i = 0; i < arr.length; i++) {
        const isDone = pipeline.step(arr[i]!);
        if (isDone) return pipeline.done();
    }

    return pipeline.done();
}
// end-snippet

assert.equal(transform(
    count(0, 1),
    take(5),
    toArray()
), [0, 1, 2, 3, 4]);

export const take_export = take;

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