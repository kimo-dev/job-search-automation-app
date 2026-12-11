export class MaxJobResultsReachedException extends Error {
    constructor() {
        super("The maximum number of searchable job results has been reached.");
        this.name = "MaxJobResultsReachedException";
    }
}