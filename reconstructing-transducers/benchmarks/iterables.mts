
export function* mapIterable<A, B>(
    fn: (a: A) => B,
    input: IterableIterator<A>
): IterableIterator<B> {
    for (const item of input) {
        yield fn(item);
    }
}

export function* filterIterable<A>(
    fn: (a: A) => boolean,
    input: IterableIterator<A>
): IterableIterator<A> {
    for (const item of input) {
        if (fn(item)) yield item;
    }
}

export function* takeIterable<A>(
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

export function* countIterable(
    start: number,
    step: number,
): IterableIterator<number> {
    let current = start;

    while (true) {
        yield current;
        current += step;
    }
}