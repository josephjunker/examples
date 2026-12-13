// begin-snippet: unfold-implementation
type UnfoldResult<Seed, Result> = {
    seed: Seed;
    result: Result;
}

function unfold<Seed, Result>(
    seed: Seed,
    fn: (seed: Seed) => UnfoldResult<Seed, Result> | undefined,
): Array<Result> {
    let results: Array<Result> = [];
    let currentSeed = seed;
    let isDone = false;

    while (!isDone) {
        const stepResult = fn(currentSeed);
        if (stepResult) {
            // When we have a value, we update our state
            results.push(stepResult.result);
            currentSeed = stepResult.seed;
        } else {
            // When we have no value, we terminate
            isDone = true;
        }
    }

    return results;
}
// end-snippet

export const unfoldBoxedExport = unfold;

// begin-snippet: unfold-unboxed
function unfoldUnboxed<Seed, Result>(
    seed: Seed,
    // The generic argument T will be discussed later
    fn: <T>(
        seed: Seed,
        step: (seed: Seed, result: Result) => T,
        end: () => T,
    ) => T,
): Array<Result> {
    let results: Array<Result> = [];
    let currentSeed = seed;
    let isDone = false;

    function step(seed: Seed, result: Result) {
        // Exactly the same as before.
        // When we have a value, we update our state
        results.push(result);
        currentSeed = seed;
    }

    function end() {
        // Exactly the same as before.
        // When we have no value, we terminate
        isDone = true;
    }

    // We don't update our own state inside this loop;
    // we let `fn` do it for us.
    while (!isDone) {
        fn(currentSeed, step, end);
    }

    return results;
}
// end-snippet

export const unfoldUnboxedExport = unfoldUnboxed;