
import { type Consumer_7_Export as Consumer_7 } from "./composition.mts"

// begin-snippet: transformation-8
type Transformation_8<In, Out> = <Final>(
    next: Consumer_7<Out, Final>
) => Consumer_7<In, Final>;
// end-snippet