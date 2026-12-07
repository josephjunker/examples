import { 
    isTerminatedExport as isTerminated
} from "./terminated.mts";

import { 
    type Transformation_7_Export as Transformation_7,
    type Consumer_7_Export as Consumer_7
 } from "./composition.mts";


// begin-snippet: transform-array-7
function transformArray_7<A, B>(
    transformer: Transformation_7<A, B, Array<B>>,
    collector: Consumer_7<B, Array<B>>,
    arr: Array<A>
): Array<B> {
    const pipeline = transformer(collector)();

    let result: Array<B> = [];

    for (let i = 0; i < arr.length; i++) {
        const newResult = pipeline.step(arr[i]!, 

            // This is delivered as kNext
            () => result);
        
        if (isTerminated(newResult)) return pipeline.done(newResult.value);

        result = newResult;
    }

    return pipeline.done(result);
}
// end-snippet