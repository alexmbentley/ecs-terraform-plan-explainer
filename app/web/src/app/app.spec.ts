import { TestBed } from '@angular/core/testing';
import { App } from './app';

async function pasteAndExplain(text: string): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const page = fixture.nativeElement as HTMLElement;

  const box = page.querySelector('textarea')!;
  box.value = text;
  box.dispatchEvent(new Event('input'));
  await fixture.whenStable();

  page.querySelector('button')!.click();
  await fixture.whenStable();
  return page;
}

describe('App', () => {
  it('reads a valid plan', async () => {
    const page = await pasteAndExplain('{"format_version":"1.2","resource_changes":[{},{}]}');
    expect(page.querySelector('.message')?.textContent).toContain('2 resources found');
  });

  it('shows an error for invalid JSON', async () => {
    const page = await pasteAndExplain('not json');
    expect(page.querySelector('.error')?.textContent).toContain("isn't valid JSON");
  });

  it('shows an error for JSON that is not a plan', async () => {
    const page = await pasteAndExplain('{"hello":"world"}');
    expect(page.querySelector('.error')?.textContent).toContain("doesn't look like a Terraform plan");
  });
});
