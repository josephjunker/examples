
import { type ConsumerExport as Consumer } from "./recap.mts";

// begin-snippet: collect-set
function collectSet<A>(): Consumer<A, Set<A>> {
    return () => {
        // We store the state here, now
        const state = new Set<A>();

        return {
            // The `_state` argument is vestigial
            step: (item, _state) => {
                state.add(item);

                // This return value is vestigial
                return state;
            },
            done: (_state) => state
        };
    };
}
// end-snippet