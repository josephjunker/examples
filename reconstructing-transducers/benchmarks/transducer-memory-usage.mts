import { 
    type ConsumerExport as Consumer, 
    count,
    filter,
    map,
    Pipeline,
    take_export as take,
    transform_export as transform
} from "../examples/everything.mts";

// begin-snippet: transducer-memory
function collectArraySized<T>(size: number): Consumer<T, Array<T>> {
    const result: Array<T> = new Array(size);
    let i = 0;

    return () => ({
        step: (input: T) => {
            result[i] = input;
            i++;
            return false;
        },
        done: () => result,
    });
}

function transducerPipeline(
    step: number,
    itemCount: number,
): Array<number> {
    return transform(
        count(0, step),
        Pipeline
            .start(filter((x: number) => x % 2 === 0))
            .into(map(x => x * 2))
            .into(filter(x => x % 3 === 0))
            .into(map(x => x + 1))
            .into(take(itemCount))
            .end(),
        collectArraySized(1_000_000)
    )
}

const results = transducerPipeline(5, 1_000_000);
// end-snippet

// I want to make sure these results get collected and the loop as a whole
// doesn't get optimized away, and this seems like one way to do it
// writeFileSync("/dev/null", JSON.stringify(results));