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

    const results = new Array(1_000_000);
    let i = 0;

    for (const item of taken) {
        results[i] = item;
        i++;
    }

    return results;
}

const results = iterablePipeline_1(5, 5_000_000);

// I want to make sure these results get collected and the loop as a whole
// doesn't get optimized away, and this seems like one way to do it
// writeFileSync("/dev/null", JSON.stringify(results));