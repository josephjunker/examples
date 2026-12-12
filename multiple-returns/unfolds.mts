export function unfoldBoxed<Seed, Result>(
    seed: Seed,
    fn: (seed: Seed) =>
        | {
              seed: Seed;
              result: Result;
          }
        | undefined,
): Array<Result> {
    let results: Array<Result> = [];
    let currentSeed = seed;

    while (true) {
        const stepResult = fn(currentSeed);
        if (stepResult) {
            results.push(stepResult.result);
            currentSeed = stepResult.seed;
        } else {
            return results;
        }
    }
}

export function unfoldUnboxed<Seed, Result>(
    seed: Seed,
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
        results.push(result);
        currentSeed = seed;
    }

    function end() {
        isDone = true;
    }

    while (!isDone) {
        fn(currentSeed, step, end);
    }

    return results;
}
