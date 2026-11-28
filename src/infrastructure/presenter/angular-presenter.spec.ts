import { TestBed } from '@angular/core/testing';
import { AngularPresenter } from './angular-presenter';

describe('AngularPresenter', () => {
  let presenter: AngularPresenter;

  beforeEach(() => {
    presenter = TestBed.inject(AngularPresenter);
  });

  it('starts in Spanish and list mode', () => {
    expect(presenter.getLanguage()).toBe('ES');
    expect(presenter.translator.getSAVE()).not.toBe('');
    expect(presenter.getIsListViewMode()).toBeTrue();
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

  it('switches between list and buy mode', () => {
    presenter.setBuyMode();
    expect(presenter.getIsListViewMode()).toBeFalse();
    presenter.setListMode();
    expect(presenter.getIsListViewMode()).toBeTrue();
  });
});
