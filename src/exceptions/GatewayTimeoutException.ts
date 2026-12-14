export class GatewayTimeoutException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "GatewayTimeoutException";
    }
}