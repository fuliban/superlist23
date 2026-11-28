import { TestBed } from '@angular/core/testing';
import { AngularPresenter } from './angular-presenter';
import { Presenter } from './presenter';

describe('AngularPresenter', () => {
    let presenter: AngularPresenter;

    // A new presenter, as after reloading the page.
    const reloadedPresenter = () => new AngularPresenter(TestBed.inject(Presenter));

    beforeEach(() => {
        localStorage.removeItem(AngularPresenter.LANGUAGE_KEY);
        presenter = TestBed.inject(AngularPresenter);
    });

    afterEach(() => {
        localStorage.removeItem(AngularPresenter.LANGUAGE_KEY);
    });

    it('starts in Spanish and list mode when no language was saved', () => {
        expect(presenter.getLanguage()).toBe('ES');
        expect(presenter.translator.getSAVE()).not.toBe('');
        expect(presenter.getIsListViewMode()).toBe(true);
    });

    it('alternates the language and the language code together', () => {
        const spanishSave = presenter.translator.getSAVE();

        presenter.alternateLanguage();
        expect(presenter.getLanguage()).toBe('EN');
        expect(presenter.translator.getSAVE()).not.toBe(spanishSave);

        presenter.alternateLanguage();
        expect(presenter.getLanguage()).toBe('ES');
        expect(presenter.translator.getSAVE()).toBe(spanishSave);
    });

    it('remembers the chosen language after a reload', () => {
        presenter.alternateLanguage();
        expect(reloadedPresenter().getLanguage()).toBe('EN');

        presenter.alternateLanguage();
        expect(reloadedPresenter().getLanguage()).toBe('ES');
    });

    it('keeps the <html lang> attribute in step with the language', () => {
        expect(document.documentElement.lang).toBe('es');
        presenter.alternateLanguage();
        expect(document.documentElement.lang).toBe('en');
        presenter.alternateLanguage();
        expect(document.documentElement.lang).toBe('es');
    });

    it('ignores an unknown saved value', () => {
        localStorage.setItem(AngularPresenter.LANGUAGE_KEY, 'XX');
        expect(reloadedPresenter().getLanguage()).toBe('ES');
    });

    it('switches between list and buy mode', () => {
        presenter.setBuyMode();
        expect(presenter.getIsListViewMode()).toBe(false);
        presenter.setListMode();
        expect(presenter.getIsListViewMode()).toBe(true);
    });
});
