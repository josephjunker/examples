import { 
    countIterable_export as countIterable,
    filterIterable_export as filterIterable, 
    mapIterable_export as mapIterable, 
    takeIterable_export as takeIterable } from "./iterables.mts";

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

// begin-snippet: interval
let i = 0;

setInterval(() => {
  const results = iterablePipeline_1(5, 1_000_000);
  i++;
  if (i === 5) process.exit();
}, 10_000)
// end-snippet