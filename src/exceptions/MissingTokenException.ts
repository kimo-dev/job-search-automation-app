export class MissingTokenException extends Error {
    constructor(message: string){
        super(message);
        this.name="MissingTokenException";
    }
}