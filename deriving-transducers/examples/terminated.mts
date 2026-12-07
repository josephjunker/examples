
// begin-snippet: continue-or-terminate
type ContinueOrTerminate<A> = {
    tag: "Terminated",
    result: A
} | {
    tag: "Continue",
    result: A
};
// end-snippet

// begin-snippet: terminated
type Terminated<T> = { tag: "Terminated"; value: T };

function makeTerminated<T>(value: T): Terminated<T> {
    return { tag: "Terminated", value };
}

function isTerminated<T>(value: T | Terminated<T>): value is Terminated<T> {
    return value && (value as Terminated<T>).tag === "Terminated";
}
// end-snippet

export type TerminatedExport<T> = Terminated<T>;
export const makeTerminatedExport = makeTerminated;
export const isTerminatedExport = isTerminated;