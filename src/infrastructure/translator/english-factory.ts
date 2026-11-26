import { EnglishTranslator } from "./english-translator";
import { Translator } from "./translator";
import { TranslatorFactory } from "./translator-factory";

export class EnglishFactory extends TranslatorFactory {
    createTranslator(): Translator {
        return new EnglishTranslator()
    }
}
