
import {
    type TransformationExport as Transformation,
    type ConsumerExport as Consumer,
    isTerminatedExport as isTerminated
 } from "./recap.mts";

// begin-snippet: consume-array-commented
function consumeArray<A, B, Final>(
    transformer: Transformation<A, B>,
    collector: Consumer<B, Final>,

    // The state is passed in here
    init: Final,

    arr: Array<A>
): Final {
    const pipeline = transformer(collector)();

    // This variable holds the state
    let result: Final = init;

    for (let i = 0; i < arr.length; i++) {
        const newResult = pipeline.step(arr[i]!, result);
        if (isTerminated(newResult)) return pipeline.done(newResult.value);

        // And this is where we update the state
        result = newResult;
    }

    return pipeline.done(result);
}
// end-snippet