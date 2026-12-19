import { collectArray, count, filter, map, Pipeline, take, transform } from "../examples/everything.mts";
import { countIterable, filterIterable, mapIterable, takeIterable } from "./iterables.mts";

export function iterablePipeline_1(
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

export function transducerPipeline_1(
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

