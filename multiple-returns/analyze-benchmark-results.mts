import { readFileSync } from "node:fs";

const benchmarkData = JSON.parse(readFileSync("results.json", "utf8"));

const boxedResults: Array<number> = benchmarkData.boxedResults;
const unboxedResults: Array<number> = benchmarkData.unboxedResults;

function oneDecimal(n: number) {
    const rounded = String(Math.round(n * 10) / 10);
    return rounded.includes(".") ? rounded : `${rounded}.0`;
}

function stats(data: Array<number>) {
    data.sort((a, b) => a - b);

    const min = data[0]!;
    const max = data[data.length - 1]!;
    const sum = data.reduce((x, y) => x + y, 0);
    const mean = sum / data.length;
    const median = data[Math.floor(data.length / 2)]!;
    const sumOfSquares = data
        .map((point) => Math.pow(point - mean, 2))
        .reduce((x, y) => x + y, 0);
    const variance = sumOfSquares / data.length;
    const standardDeviation = Math.sqrt(variance);

    console.log(`minimum:         ${oneDecimal(min)}`);
    console.log(`maximum:         ${oneDecimal(max)}`);
    console.log(`mean:            ${oneDecimal(mean)}`);
    console.log(`median:          ${oneDecimal(median)}`);
    console.log(
        `std. deviation:  ${Math.round(standardDeviation * 100) / 100}`,
    );

    return median;
}

function threeDigits(n: number): string {
    return String(n).slice(0, 4);
}

console.log("Boxed results:");
console.log("----------------------");
const boxedMedian = stats(boxedResults);
console.log();
console.log("Unboxed results:");
console.log("----------------------");
const unboxedMedian = stats(unboxedResults);
console.log();
console.log(
    `Boxed is ${threeDigits(boxedMedian / unboxedMedian)}x slower than unboxed`,
);
