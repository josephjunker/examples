import { readFileSync } from "node:fs";

type RunResults = {
    dataSize: number,
    iterableResults: Array<number>,
    transducerResults: Array<number>
}

const benchmarkData: Array<RunResults> = JSON.parse(readFileSync("results.json", "utf8"));

function computeOnce(benchmarkData: RunResults) {
    const iterableResults: Array<number> = benchmarkData.iterableResults;
    const transducerResults: Array<number> = benchmarkData.transducerResults;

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

    console.log("Iterable results:");
    console.log("----------------------");
    const iterableMedian = stats(iterableResults);
    console.log();
    console.log("Transducer results:");
    console.log("----------------------");
    const transducerMedian = stats(transducerResults);
    console.log();
    console.log(
        `Iterable is ${threeDigits(iterableMedian / transducerMedian)}x slower than transducer for data size ${benchmarkData.dataSize}`
    );
    console.log();
}

for (const data of benchmarkData) {
    computeOnce(data);
}