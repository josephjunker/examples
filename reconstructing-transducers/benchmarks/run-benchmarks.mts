import { readFileSync } from "node:fs";
import { writeFileSync } from "node:fs";
import { iterablePipeline_1, transducerPipeline_1 } from "./pipelines.mts";

async function waitOneSecond() {
    await new Promise((resolve) => setTimeout(resolve, 1000));
}

async function runGC() {
    // I've tried benchmarks with and without manual GC; it appears to make no difference
    // if (!global || !global.gc) throw new Error("Run with --expose-gc");
    // global.gc();
    // GC collection is not guaranteed after calling global.gc(), but
    // 1 second seems like vastly more time than it would need.
    await waitOneSecond();
}

async function singleBenchmark<T>(count: number, fn: (dataSize: number) => T, dataSize: number): Promise<number> {
    await runGC();
    const results = new Array(count);
    const start = performance.now();

    for (let i = 0; i < count; i++) {
        results[i] = fn(dataSize);
    }

    const stop = performance.now();

    // I want to make sure these results get collected and the loop as a whole
    // doesn't get optimized away, and this seems like one way to do it
    writeFileSync("/dev/null", JSON.stringify(results));

    return stop - start;
}

// begin-snippet: consumption-functions
function runIterable(dataSize: number): Array<Array<number>> {
    let result = new Array(1000);

    for (let i = 1; i <= 10; i++) {
        result[i] = iterablePipeline_1(Math.ceil(i / 100), dataSize);
    }

    return result;
}

function runTransducer(dataSize: number): Array<Array<number>> {
    let result = new Array(1000);

    for (let i = 1; i <= 10; i++) {
        result[i] = transducerPipeline_1(Math.ceil(i / 100), dataSize);
    }

    return result;
}
// end-snippet

type SuiteArgs = {
    repsPerBenchmark: number,
    dataSize: number
}

async function oneSuite({
    repsPerBenchmark,
    dataSize
}: SuiteArgs) {
    const NUM_BENCHMARKS = 30;

    const iterableResults: Array<number> = [];
    const transducerResults: Array<number> = [];

    console.log();
    console.log(`Running benchmark for data size ${dataSize}`);

    for (let i = 0; i < NUM_BENCHMARKS; i++) {
        const warmup1 = await singleBenchmark(repsPerBenchmark, runIterable, dataSize);
        const warmup2 = await singleBenchmark(repsPerBenchmark, runIterable, dataSize);
        iterableResults.push(await singleBenchmark(repsPerBenchmark, runIterable, dataSize));

        const warmup3 = await singleBenchmark(repsPerBenchmark, runTransducer, dataSize);
        const warmup4 = await singleBenchmark(repsPerBenchmark, runTransducer, dataSize);
        transducerResults.push(await singleBenchmark(repsPerBenchmark, runTransducer, dataSize));

        console.log(`Done with benchmark ${i + 1}/${NUM_BENCHMARKS} for data size ${dataSize}`);
    }

    return {
        dataSize,
        iterableResults,
        transducerResults
    }
}

console.log();

const suiteArgs: Array<SuiteArgs> = [
    { dataSize: 10, repsPerBenchmark: 10_000 },
    { dataSize: 100, repsPerBenchmark: 1_000 },
    { dataSize: 1_000, repsPerBenchmark: 1000 },
    { dataSize: 10_000, repsPerBenchmark: 10 }
]

const results = [];

for (const args of suiteArgs) {
    results.push(await oneSuite(args));
}

writeFileSync(
    "results.json",
    JSON.stringify(
        results,
        null,
        4,
    ),
    "utf-8",
);

console.log();
console.log("Benchmarking complete");
console.log();
