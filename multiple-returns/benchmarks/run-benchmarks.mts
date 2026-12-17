import { readFileSync } from "node:fs";
import { writeFileSync } from "node:fs";
import { 
    unfoldBoxedExport as unfoldBoxed,
    unfoldUnboxedExport as unfoldUnboxed } from "../examples/unfolds.mts";

type Data = {
    start: number;
    stop: number;
    step: number;
};

console.log("Loading input data");

const data: Array<Data> = JSON.parse(
    readFileSync("one-thousand-inputs.json", "utf-8"),
);

async function waitOneSecond() {
    await new Promise((resolve) => setTimeout(resolve, 1000));
}

async function runGC() {
    if (!global || !global.gc) throw new Error("Run with --expose-gc");
    global.gc();
    // GC collection is not guaranteed after calling global.gc(), but
    // 1 second seems like vastly more time than it would need.
    await waitOneSecond();
}

async function singleBenchmark<T>(count: number, fn: () => T): Promise<number> {
    await runGC();
    const results = new Array(count);
    const start = performance.now();

    for (let i = 0; i < count; i++) {
        results[i] = fn();
    }

    const stop = performance.now();

    // I want to make sure these results get collected and the loop as a whole
    // doesn't get optimized away, and this seems like one way to do it
    writeFileSync("/dev/null", JSON.stringify(results));

    return stop - start;
}

// begin-snippet: consumption-functions
function runBoxed(): Array<number> {
    let result = new Array(data.length);

    for (let i = 0; i < data.length; i++) {
        const input = data[i]!;

        result[i] = unfoldBoxed(input.start, (seed) => {
            const countsUp = input.step > input.start;
            const keepGoing = countsUp 
                ? seed < input.stop 
                : seed > input.stop;

            return keepGoing
                ? {
                      seed: seed + input.step,
                      result: seed,
                  }
                : undefined;
        }
        );
    }

    return result;
}

function runUnboxed(): Array<number> {
    let result = new Array(data.length);

    for (let i = 0; i < data.length; i++) {
        const input = data[i]!;
        result[i] = unfoldUnboxed<number, number>(
            input.start,
            (seed, step, end) => {
                const countsUp = input.step > input.start;
                const keepGoing = countsUp 
                    ? seed < input.stop 
                    : seed > input.stop;

                return keepGoing 
                    ? step(seed + input.step, seed) 
                    : end();
            }
        );
    }

    return result;
}
// end-snippet

const REPS_PER_BENCHMARK = 10;
const NUM_BENCHMARKS = 30;

const unboxedResults: Array<number> = [];
const boxedResults: Array<number> = [];

console.log();
console.log("Running benchmarks");

for (let i = 0; i < NUM_BENCHMARKS; i++) {
    const warmup1 = await singleBenchmark(REPS_PER_BENCHMARK, runUnboxed);
    const warmup2 = await singleBenchmark(REPS_PER_BENCHMARK, runUnboxed);
    unboxedResults.push(await singleBenchmark(REPS_PER_BENCHMARK, runUnboxed));

    const warmup3 = await singleBenchmark(REPS_PER_BENCHMARK, runBoxed);
    const warmup4 = await singleBenchmark(REPS_PER_BENCHMARK, runBoxed);
    boxedResults.push(await singleBenchmark(REPS_PER_BENCHMARK, runBoxed));

    console.log(`Done with benchmark ${i + 1}/${NUM_BENCHMARKS}`);
}

console.log();

writeFileSync(
    "results.json",
    JSON.stringify(
        {
            unboxedResults,
            boxedResults,
        },
        null,
        4,
    ),
    "utf-8",
);

console.log();
console.log("Benchmarking complete");
console.log();
