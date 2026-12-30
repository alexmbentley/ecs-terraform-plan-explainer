import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let api: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(HttpTestingController);
  });

  // Pastes the text, clicks the button and returns the page
  async function pasteAndExplain(text: string) {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    const box = page.querySelector('textarea')!;
    box.value = text;
    box.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    page.querySelector('button')!.click();
    return { fixture, page };
  }

  it('shows the counts from the API', async () => {
    const { fixture, page } = await pasteAndExplain('{"format_version":"1.2"}');

    const request = api.expectOne('/api/summary');
    expect(request.request.method).toBe('POST');
    request.flush({ counts: { create: 4, update: 3, delete: 2, replace: 1 } });
    await fixture.whenStable();

    const message = page.querySelector('.message')?.textContent;
    expect(message).toContain('4 to create');
    expect(message).toContain('3 to update');
    expect(message).toContain('2 to delete');
    expect(message).toContain('1 to replace');
  });

  it('shows the error the API sends back', async () => {
    const { fixture, page } = await pasteAndExplain('{"format_version":"1.2"}');

    api
      .expectOne('/api/summary')
      .flush({ error: 'Message from the API' }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();

    expect(page.querySelector('.error')?.textContent).toContain('Message from the API');
    expect(page.querySelector('.message')).toBeNull();
  });

  it('shows an error when the API is down', async () => {
    const { fixture, page } = await pasteAndExplain('{"format_version":"1.2"}');

    api.expectOne('/api/summary').error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(page.querySelector('.error')?.textContent).toContain('Something went wrong');
  });

  it('shows an error for invalid JSON without calling the API', async () => {
    const { fixture, page } = await pasteAndExplain('not json');
    api.expectNone('/api/summary');
    await fixture.whenStable();

    expect(page.querySelector('.error')?.textContent).toContain("isn't valid JSON");
  });
});
