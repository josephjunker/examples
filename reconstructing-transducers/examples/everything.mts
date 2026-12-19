
export type Consumer<StepInput, FinalResult> = {
    // Returns true if the caller should stop providing values
    step: (input: StepInput) => boolean;
    collect: () => FinalResult;
};

export type ConsumerFactory<StepInput, FinalResult> = () => Consumer<
    StepInput,
    FinalResult
>;

export type Transformation<In, Out> = <Final>(
    next: ConsumerFactory<Out, Final>,
) => ConsumerFactory<In, Final>;

export type Collector<In, Final> = () => ConsumerFactory<In, Final>;

export type Producer<A> = () => <T>(value: (t: A) => T, setDone: () => T) => T;


export function transform<In, Out, Final>(
    source: Producer<In>,
    transformation: Transformation<In, Out>,
    sink: ConsumerFactory<Out, Final>,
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

    return k.collect();
}

export function map<A, B>(fn: (a: A) => B): Transformation<A, B> {
    return function <Final>(
        next: ConsumerFactory<B, Final>,
    ): ConsumerFactory<A, Final> {
        return () => {
            const k = next();

            return {
                step: (input: A) => k.step(fn(input)),
                collect: k.collect,
            };
        };
    };
}

export function filter<T>(fn: (t: T) => boolean) {
    return function <Final>(
        next: ConsumerFactory<T, Final>,
    ): ConsumerFactory<T, Final> {
        return () => {
            const k = next();

            return {
                step: (input: T) => (fn(input) ? k.step(input) : false),
                collect: k.collect,
            };
        };
    };
}

export function take<A>(count: number): Transformation<A, A> {
    if (count < 0) throw new Error("count must be >= 0");

    return function <Final>(
        next: ConsumerFactory<A, Final>,
    ): ConsumerFactory<A, Final> {
        return () => {
            const k = next();

            let taken = 0;

            return {
                step: (a: A) => {
                    taken++;
                    if (taken > count) {
                        return true;
                    }
                    return k.step(a);
                },
                collect: k.collect,
            };
        };
    };
}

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

export function collectArray<T>(): ConsumerFactory<T, Array<T>> {
    const result: Array<T> = [];

    return () => ({
        step: (input: T) => {
            result.push(input);
            return false;
        },
        collect: () => result,
    });
}