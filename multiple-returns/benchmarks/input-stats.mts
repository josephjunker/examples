import { readFileSync } from "node:fs";
import { type Data } from "./generate-input-data.mts";

const input: Array<Data> = JSON.parse(
    readFileSync("one-thousand-inputs.json", "utf-8"),
);

console.log();
console.log("Collecting summary statistics on input sizes");
console.log();

const steps = input.map(({ start, stop, step }) => (stop - start) / step);

steps.sort((a, b) => a - b);
const sum = steps.reduce((acc, x) => acc + x, 0);
const max = steps[999]!;

console.log("Summary stats on step counts");
console.log("----------------------------");
console.log(`Mean:    ${sum / 1000}`);
console.log(`Median:  ${steps[499]}`);
console.log(`Minimum: ${steps[0]}`);
console.log(`Maximum: ${max}`);
console.log();

const buckets = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const bucketSize = 10_000 / 10 + 1;

for (const step of steps) {
    buckets[Math.floor(step / bucketSize)]! += 1;
}

console.log("Step counts, bucketed by size:");
for (let i = 0; i < 10; i++) {
    const start = String(i * bucketSize);
    const end = String((i + 1) * bucketSize);
    const prefix = `${start}-${end}:`.padEnd(10, " ");

    console.log(`${prefix} ${buckets[i]}`);
}
console.log();
