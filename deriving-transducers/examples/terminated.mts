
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
const tag = "magic string unlikely to ever occur elsewhere in practice" as const;

type Terminated<T> = { tag: typeof tag; value: T };

function makeTerminated<T>(value: T): Terminated<T> {
    return { tag, value };
}

function isTerminated<T>(value: T | Terminated<T>): value is Terminated<T> {
    return value && (value as Terminated<T>).tag === tag;
}
// end-snippet

export type TerminatedExport<T> = Terminated<T>;
export const makeTerminatedExport = makeTerminated;
export const isTerminatedExport = isTerminated;