import type { TransformationExport as Transformation } from "./final.mts";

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