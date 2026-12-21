
// begin-snippet: iterable-fns
function* mapIterable<A, B>(
    fn: (a: A) => B,
    input: IterableIterator<A>
): IterableIterator<B> {
    for (const item of input) {
        yield fn(item);
    }
}

function* filterIterable<A>(
    fn: (a: A) => boolean,
    input: IterableIterator<A>
): IterableIterator<A> {
    for (const item of input) {
        if (fn(item)) yield item;
    }
}

function* takeIterable<A>(
    count: number,
    input: IterableIterator<A> 
): IterableIterator<A> {
    let taken = 0;

    for (const item of input) {
        if (taken >= count) return;
        yield item;
        taken++;
    }
}

function* countIterable(
    start: number,
    step: number,
): IterableIterator<number> {
    let current = start;

    while (true) {
        yield current;
        current += step;
    }
}
// end-snippet

export const mapIterable_export = mapIterable;
export const filterIterable_export = filterIterable;
export const takeIterable_export = takeIterable;
export const countIterable_export = countIterable;