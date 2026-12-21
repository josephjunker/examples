
import { type ConsumerExport as Consumer } from "./recap.mts";

// begin-snippet: collect-set
function collectSet<A>(): Consumer<A, Set<A>> {
    return () => {
        const state = new Set();

        return {
            // The `state` argument is vestigial
            step: (item, state) => {
                state.add(item);

                // This return value is vestigial
                return state;
            },
            done: (state) => state
        };
    };
}
// end-snippet