import {
    type TransformationExport as Transformation,
    type ConsumerExport as Consumer
} from "./everything.mts";

export function drop<A>(count: number): Transformation<A, A> {
    return function <Final>(next: Consumer<A, Final>): Consumer<A, Final> {
        return () => {
            const kNext = next();

            let dropped = 0;

            return {
                step: (input) => {
                    dropped++;

                    return dropped > count ?
                        kNext.step(input) :
                        true;
                },
                done: kNext.done
            };
        };
    }
}