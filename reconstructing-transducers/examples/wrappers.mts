
import {
    ConsumerExport as Consumer,
    TransformationExport as Transformation
} from "./everything.mts";

// begin-snippet: wrapper
type Wrapper<T> = {
    tag: "Value",
    value: T
} | {
    tag: "Done"
};

type Producer_Bad<T> = () => () => Wrapper<T>;

function fromArray_bad<A>(arr: Array<A>): Producer_Bad<A> {
    return () => {
        let index = -1;

        return () => {
            index++;
            if (index >= arr.length) return { tag: "Done" };
            return {
                tag: "Value",
                value: arr[index]!
            }
        };
    };
}

function transform_bad<In, Out, Final>(
    source: Producer_Bad<In>,
    transformation: Transformation<In, Out>,
    sink: Consumer<Out, Final>,
): Final {
    const getter = source();
    const k = transformation(sink)();

    while (true) {
        const input = getter();
        if (input.tag === "Done") break;
        const isDone = k.step(input.value);
        if (isDone) break;
    }

    return k.done();
}
// end-snippet: wrapper