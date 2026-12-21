import { 
    collectArray,
    count,
    filter,
    map,
    Pipeline,
    take_export as take,
    transform_export as transform
} from "../examples/everything.mts";
import { 
    countIterable_export as countIterable, 
    filterIterable_export as filterIterable, 
    mapIterable_export as mapIterable, 
    takeIterable_export as takeIterable } from "./iterables.mts";

// begin-snippet: pipelines
export function iterablePipeline(
    step: number,
    count: number
): Array<number> {

    const input = countIterable(0, step);
    const filtered_1 = filterIterable(x => x % 2 === 0, input);
    const mapped_1 = mapIterable(x => x * 2, filtered_1);
    const filtered_2 = filterIterable(x => x % 3 === 0, mapped_1);
    const mapped_2 = mapIterable(x => x + 1, filtered_2);
    const taken = takeIterable(count, mapped_2);

    return [...taken];
}

export function transducerPipeline(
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
        collectArray()
    )
}
// end-snippet
