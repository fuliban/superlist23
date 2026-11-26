import { SpanishTranslator } from "./spanish-translator";
import { Translator } from "./translator";
import { TranslatorFactory } from "./translator-factory";

export class SpanishFactory extends TranslatorFactory {
    createTranslator(): Translator {
        return new SpanishTranslator()  
    }
}
