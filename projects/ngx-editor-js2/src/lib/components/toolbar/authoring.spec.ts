import { createComponent, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ToolbarInlineComponent } from '../toolbar-inline/toolbar-inline.component';
import { NgxEditorJs2Component } from '../../ngx-editor-js2.component';

describe('Block authoring', () => {
  async function render() {
    const fixture = TestBed.createComponent(NgxEditorJs2Component);
    fixture.componentRef.setInput('requestBlocks', false);
    fixture.componentRef.setInput('blocks', [
      {
        blockId: 'title',
        sortIndex: 0,
        componentInstanceName: 'HeaderBlockComponent',
        dataClean: 'Heading',
        savedAction: 'h2',
      },
      {
        blockId: 'body',
        sortIndex: 1,
        componentInstanceName: 'ParagraphBlockComponent',
        dataClean: 'Text',
        savedAction: 'medium',
      },
    ]);
    fixture.detectChanges();
    // Block creation is scheduled on RxJS's async scheduler.
    await new Promise((resolve) => setTimeout(resolve, 0));
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      host,
      read: () => firstValueFrom(fixture.componentInstance.editorJsService.getBlocks$()),
    };
  }

  it('preserves values and updates every index when moving or deleting a block', async () => {
    const { fixture, host, read } = await render();
    expect(host.querySelectorAll('toolbar')).toHaveLength(2);
    host.querySelector<HTMLButtonElement>('header-block [aria-label="Move down"]')!.click();
    fixture.detectChanges();
    expect((await read()).map((b) => [b.sortIndex, b.dataClean])).toEqual([
      [0, 'Text'],
      [1, 'Heading'],
    ]);
    host.querySelector<HTMLButtonElement>('header-block [aria-label="Delete block"]')!.click();
    fixture.detectChanges();
    expect((await read()).map((b) => b.blockId)).toEqual(['body']);
    expect(host.querySelector<HTMLButtonElement>('[aria-label="Delete block"]')!.disabled).toBe(
      true
    );
  });

  it('filters literal text and adds a block directly below the trigger', async () => {
    const { fixture, host, read } = await render();
    host.querySelector<HTMLButtonElement>('header-block [aria-label="Add block below"]')!.click();
    fixture.detectChanges();
    const filter = document.querySelector<HTMLInputElement>('toolbar-blocks input')!;
    filter.value = '[';
    filter.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(document.querySelector('toolbar-blocks [role=status]')?.textContent).toContain(
      'No matching'
    );
    filter.value = 'HEADER';
    filter.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    document.querySelector<HTMLButtonElement>('toolbar-blocks .grid button')!.click();
    fixture.detectChanges();
    expect((await read()).map((b) => [b.componentInstanceName, b.sortIndex])).toEqual([
      ['HeaderBlockComponent', 0],
      ['HeaderBlockComponent', 1],
      ['ParagraphBlockComponent', 2],
    ]);
  });

  it('keeps selected markup as text and persists inline code through the form', async () => {
    const { host, read } = await render();
    const paragraph = host.querySelector('paragraph-block p')!;
    paragraph.textContent = '<example>';
    const selection = window.getSelection()!;
    const range = document.createRange();
    range.selectNodeContents(paragraph.firstChild!);
    selection.removeAllRanges();
    selection.addRange(range);
    const toolbar = createComponent(ToolbarInlineComponent, {
      environmentInjector: TestBed.inject(EnvironmentInjector),
    });
    toolbar.setInput('selection', selection);
    toolbar.instance.run('code');
    toolbar.destroy();
    selection.removeAllRanges();
    expect(paragraph.querySelector('code')?.textContent).toBe('<example>');
    expect((await read())[1].dataClean).toContain('&lt;example&gt;');
  });

  it('accepts relative and HTTPS links and rejects executable URLs', () => {
    const toolbar = TestBed.createComponent(ToolbarInlineComponent).componentInstance;
    for (const url of ['/guide', '#section', 'https://angular.dev']) {
      toolbar.url = url;
      expect(toolbar.validLink()).toBe(true);
    }
    toolbar.url = 'javascript:alert(1)';
    expect(toolbar.validLink()).toBe(false);
  });
});
