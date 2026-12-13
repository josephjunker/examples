import { writeFileSync } from "node:fs";

// begin-snippet: data-generation
export type Data = {
    start: number;
    stop: number;
    step: number;
};

function randomBigNat(): number {
    return Math.floor(Math.random() * 100_000) + 1;
}

function randomSmallNat(): number {
    return Math.floor(Math.random() * 100) + 1;
}

function randomBoolean(): boolean {
    return Math.random() < 0.5;
}

function randomData(): Data {
    let result;

    if (randomBoolean()) {
        result = {
            start: -randomBigNat(),
            stop: randomBigNat(),
            step: randomSmallNat(),
        };
    } else {
        result = {
            start: randomBigNat(),
            stop: -randomBigNat(),
            step: -randomSmallNat(),
        };
    }

    const steps = (result.stop - result.start) / result.step;

    if (steps > 10_000) return randomData();

    return result;
}

export function generateData(): Array<Data> {
    let results: Array<Data> = [];

    for (let i = 0; i < 1000; i++) {
        results.push(randomData());
    }

    return results;
}
// end-snippet

console.log("Generating benchmark data");
const testData = generateData();

console.log("Saving benchmark input data");
writeFileSync("one-thousand-inputs.json", JSON.stringify(testData), "utf-8");
console.log("Benchmark data is saved");
console.log();
