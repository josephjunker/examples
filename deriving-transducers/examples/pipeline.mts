import {
    type TransformationExport as Transformation,
    type ConsumerExport as Consumer,
    map_export as map,
    filter,
    take

 } from "./final.mts";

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
const betterNested = Pipeline
    .start(map((str: string) => str.length))
    .into(filter(n => n % 2 === 0))
    .into(map(n => n * 5))
    .into(take(5))
    .end()
// end-snippet