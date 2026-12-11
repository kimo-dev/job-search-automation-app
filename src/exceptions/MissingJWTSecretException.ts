export class MissingJwtSecretException extends Error {
    constructor(message: string){
        super(message);
        this.name="MissingJwtSecretException";
    }
}