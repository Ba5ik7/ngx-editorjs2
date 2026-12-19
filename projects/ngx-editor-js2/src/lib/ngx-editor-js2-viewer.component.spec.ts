import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgxEditorJs2ViewerComponent } from './ngx-editor-js2-viewer.component';

@Component({
  selector: 'test-addon-client',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<output [attr.data-action]="savedAction()">{{ value() }}</output>`,
})
class TestAddonClientComponent {
  readonly value = input.required<string>();
  readonly savedAction = input<string>();
}

describe('NgxEditorJs2ViewerComponent', () => {
  it('renders sanitized built-in content in saved order without changing the records', () => {
    const fixture = TestBed.createComponent(NgxEditorJs2ViewerComponent);
    const blocks = Object.freeze([
      Object.freeze({
        blockId: 'paragraph',
        sortIndex: 4,
        componentInstanceName: 'ParagraphBlockComponent',
        dataClean: '<em>Read me</em><input value="not read-only">',
        savedAction: 'title-medium',
      }),
      Object.freeze({
        blockId: 'header',
        sortIndex: 1,
        componentInstanceName: 'HeaderBlockComponent',
        dataClean: '<strong>Heading</strong>',
        savedAction: 'h3',
      }),
    ]);
    fixture.componentRef.setInput('blocks', blocks);
    fixture.detectChanges();

    const viewer: HTMLElement = fixture.nativeElement;
    expect(Array.from(viewer.querySelectorAll('h3, p'), (element) => element.tagName))
      .toEqual(['H3', 'P']);
    expect(viewer.querySelector('h3 strong')?.textContent).toBe('Heading');
    expect(viewer.querySelector('p.title-medium em')?.textContent).toBe('Read me');
    expect(viewer.querySelector('[contenteditable], input, button')).toBeNull();
    expect(blocks[0].dataClean).toContain('<input');
  });

  it('uses built-in defaults for missing or unsupported actions and clears an empty document', () => {
    const fixture = TestBed.createComponent(NgxEditorJs2ViewerComponent);
    fixture.componentRef.setInput('blocks', [
      { blockId: 'h', sortIndex: 0, componentInstanceName: 'HeaderBlockComponent', dataClean: 'Title' },
      {
        blockId: 'p', sortIndex: 1, componentInstanceName: 'ParagraphBlockComponent',
        dataClean: 'Body', savedAction: 'unknown-style',
      },
    ]);
    fixture.detectChanges();

    const viewer: HTMLElement = fixture.nativeElement;
    expect(viewer.querySelector('h1')?.textContent).toBe('Title');
    expect(viewer.querySelector('p.medium')?.textContent).toBe('Body');

    fixture.componentRef.setInput('blocks', null);
    fixture.detectChanges();
    expect(viewer.querySelector('h1, p')).toBeNull();
  });

  it('renders all saved heading levels and paragraph styles', () => {
    const fixture = TestBed.createComponent(NgxEditorJs2ViewerComponent);
    const headingLevels = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
    const paragraphStyles = ['small', 'medium', 'large', 'title-small', 'title-medium', 'title-large'];
    fixture.componentRef.setInput('blocks', [
      ...headingLevels.map((savedAction, sortIndex) => ({
        blockId: savedAction, sortIndex, componentInstanceName: 'HeaderBlockComponent',
        dataClean: savedAction, savedAction,
      })),
      ...paragraphStyles.map((savedAction, sortIndex) => ({
        blockId: savedAction, sortIndex, componentInstanceName: 'ParagraphBlockComponent',
        dataClean: savedAction, savedAction,
      })),
    ]);
    fixture.detectChanges();

    const viewer: HTMLElement = fixture.nativeElement;
    for (const level of headingLevels) {
      expect(viewer.querySelector(level)?.textContent).toBe(level);
    }
    for (const style of paragraphStyles) {
      expect(viewer.querySelector(`p.${style}`)?.textContent).toBe(style);
    }
  });

  it('keeps blocks with duplicate or missing IDs and uses a placeholder for malformed values', () => {
    const fixture = TestBed.createComponent(NgxEditorJs2ViewerComponent);
    const paragraph = { componentInstanceName: 'ParagraphBlockComponent' };
    fixture.componentRef.setInput('blocks', [
      { ...paragraph, blockId: 'repeat', sortIndex: 2, dataClean: 'Second' },
      { ...paragraph, blockId: 'repeat', sortIndex: 1, dataClean: 'First' },
      { ...paragraph, sortIndex: 'invalid', dataClean: 'Last', savedAction: {} },
      { ...paragraph, sortIndex: 3, dataClean: 'Third' },
      { ...paragraph, blockId: '', sortIndex: 4, dataClean: { html: '<em>Hidden</em>' } },
    ]);
    fixture.detectChanges();

    const viewer: HTMLElement = fixture.nativeElement;
    expect(Array.from(viewer.querySelectorAll('p'), (element) => element.textContent))
      .toEqual(['First', 'Second', 'Third', 'Invalid block content', 'Last']);
    expect(viewer.querySelector('paragraph-block-client:last-child p')?.className).toBe('medium');
    expect(viewer.querySelector('em')).toBeNull();
  });

  it('renders only registered add-on clients and updates their value and savedAction inputs', () => {
    const fixture = TestBed.createComponent(NgxEditorJs2ViewerComponent);
    const block = {
      blockId: 'image',
      sortIndex: 2,
      componentInstanceName: 'NgxEditorJs2ImageComponent',
      dataClean: '{"title":"<cover>"}',
      savedAction: 'wide',
    };
    const unknown = {
      blockId: 'unknown',
      sortIndex: 0,
      componentInstanceName: 'constructor',
      dataClean: '<strong>Do not render</strong>',
    };
    fixture.componentRef.setInput('blocks', [unknown, block]);
    fixture.detectChanges();

    const viewer: HTMLElement = fixture.nativeElement;
    expect(Array.from(viewer.querySelectorAll('.block-placeholder'), (element) => element.textContent))
      .toEqual(['Unsupported block', 'Unsupported block']);
    expect(viewer.querySelector('strong')).toBeNull();

    fixture.componentRef.setInput('customClients', {
      NgxEditorJs2ImageComponent: TestAddonClientComponent,
    });
    fixture.detectChanges();

    const output = viewer.querySelector('output');
    expect(output?.textContent).toBe(block.dataClean);
    expect(output?.getAttribute('data-action')).toBe('wide');
    expect(viewer.querySelector('.block-placeholder')?.textContent).toBe('Unsupported block');
    expect(viewer.querySelectorAll('.block-placeholder')).toHaveLength(1);
    expect(viewer.textContent).not.toContain('Do not render');

    fixture.componentRef.setInput('blocks', [
      { ...block, dataClean: '{"title":"Replacement"}', savedAction: undefined },
    ]);
    fixture.detectChanges();
    expect(viewer.querySelector('output')).toBe(output);
    expect(output?.textContent).toBe('{"title":"Replacement"}');
    expect(output?.hasAttribute('data-action')).toBe(false);

    fixture.componentRef.setInput('customClients', {});
    fixture.detectChanges();
    expect(viewer.querySelector('output')).toBeNull();
    expect(viewer.textContent?.trim()).toBe('Unsupported block');
  });
});
