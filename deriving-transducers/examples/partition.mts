import { type Transformation_5_Export as Transformation_5 } from "./stateful.mts";
import { type TerminatedExport as Terminated } from "./terminated.mts";

// begin-snippet: partition-by-incomplete
function partitionBy_incomplete_6<A, B, Final>(
    testFn: (a: A) => B): Transformation_5<A, Array<A>, Final> {

    return () => {
        let firstCall = true;
        let lastValue: B;
        let buffer: Array<A> = [];

        return (item, kSkip, kNext) => {
            if (firstCall) {
                firstCall = false;
                lastValue = testFn(item);
                buffer.push(item);

                return kSkip();
            }

            const currentValue = testFn(item);

            if (currentValue === lastValue) {
                buffer.push(item);
                return kSkip();
            } else {
                const oldBuffer = buffer;
                buffer = [item];
                lastValue = currentValue;

                return kNext(oldBuffer);
            }
        }
    }
}
// end-snippet

// begin-snippet: transformation-bad
type Transformation_bad_6<A, B, Final> = () => {
    step: (a: A, kSkip: () => Final, kStep: (b: B) => Final) => Final | Terminated<Final>;
    done: (kStep: (b: B) => Final, kDone: (final: Final) => Final) => Final
}
// end-snippet

// begin-snippet: transformation-gnarly
type Transformation_gnarly_6<A, B, Final> = () => {
    step: (a: A, kSkip: () => Final, kStep: (b: B) => Final) => Final | Terminated<Final>;
    done: (kStep: (a: A, kSkip: () => Final, kStep: (b: B) => Final) => Final,
           finalSoFar: Final,
           kDone: (final: Final) => Final) => Final
};
// end-snippet