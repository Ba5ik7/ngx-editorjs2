import { Component, EventEmitter, input, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'toolbar-inline',
  imports: [MatIcon, FormsModule],
  styleUrl: '../toolbar/controls.css',
  template: `
    @if (showURLInputField()) {
      <form class="popup" (ngSubmit)="applyLink()">
        <label
          >Link URL<input type="text" name="url" placeholder="https://" [(ngModel)]="url"
        /></label>
        <button type="submit" [disabled]="!validLink()">Apply</button>
        <button type="button" (click)="run('unlink')">Remove</button>
      </form>
    } @else {
      <div
        class="popup"
        role="group"
        aria-label="Format selection"
        (mousedown)="$event.preventDefault()"
      >
        @for (item of options; track item[0]) {
          <button
            type="button"
            [title]="item[2]"
            [attr.aria-label]="item[2]"
            [attr.aria-pressed]="active(item[0])"
            (click)="run(item[0])"
          >
            <mat-icon>{{ item[1] }}</mat-icon>
          </button>
        }
      </div>
    }
  `,
  styles: `
    .popup {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      max-width: calc(100vw - 24px);
      align-items: center;
      padding: 5px 10px;
    }
    div.popup {
      width: 430px;
      gap: clamp(2px, 1vw, 16px);
    }
    div button {
      flex: auto;
    }
    label {
      display: grid;
      flex: 1 1 320px;
      font-size: 13px;
      min-width: 0;
    }
    input {
      font-size: 16px;
      font-weight: 400;
      padding: 4px;
    }
    form button {
      padding-inline: 20px;
      border: var(--border);
      color: var(--link);
    }
    button[type='submit'] {
      background: var(--ngx-color-action, #2249ca);
      color: var(--ngx-color-on-action, #fff);
      box-shadow: var(--ngx-depth);
    }
  `,
})
export class ToolbarInlineComponent {
  readonly selection = input.required<Selection>();
  @Output('closeOverlay') closeOverlayEmitter = new EventEmitter<void>();
  readonly showURLInputField = signal(false);
  private range?: Range;
  url = '';
  readonly options = [
    ['bold', 'format_bold', 'Bold'],
    ['italic', 'format_italic', 'Italic'],
    ['underline', 'format_underlined', 'Underline'],
    ['strikeThrough', 'strikethrough_s', 'Strikethrough'],
    ['mark', 'format_color_fill', 'Highlight'],
    ['link', 'link', 'Link'],
    ['code', 'code', 'Inline code'],
    ['removeFormat', 'format_clear', 'Clear formatting'],
  ];

  validLink() {
    return /^(https?:\/\/|mailto:|tel:|\/|#|\.\.?\/)/i.test(this.url.trim());
  }
  applyLink() {
    if (this.validLink()) this.run('createLink');
  }

  private parent(range: Range) {
    const node = range.commonAncestorContainer;
    return node instanceof Element ? node : node.parentElement;
  }
  active(command: string) {
    const selection = this.selection();
    if (!selection.rangeCount) return false;
    if (['link', 'code', 'mark'].includes(command)) {
      return !!this.parent(selection.getRangeAt(0))?.closest(command === 'link' ? 'a' : command);
    }
    return document.queryCommandState?.(command) ?? false;
  }

  run(command: string) {
    const selection = this.selection();
    const range = this.range ?? selection.getRangeAt(0).cloneRange();
    const parent = this.parent(range);
    const editor = parent?.closest<HTMLElement>('[contenteditable]');
    if (!editor) return;
    if (command === 'link') {
      this.range = range;
      this.url = parent?.closest('a')?.getAttribute('href') ?? '';
      this.showURLInputField.set(true);
      return;
    }
    editor.focus();
    selection.removeAllRanges();
    selection.addRange(range);
    if (command === 'mark' || command === 'code') {
      const existing = parent?.closest(command);
      if (existing) existing.replaceWith(...existing.childNodes);
      else {
        const element = document.createElement(command);
        if (command === 'code') element.className = 'inline-code';
        element.append(range.extractContents());
        range.insertNode(element);
      }
    } else if (command === 'removeFormat') {
      document.execCommand('removeFormat');
      document.execCommand('unlink');
      for (const tag of ['mark', 'code']) {
        const wrapper = parent?.closest(tag);
        if (wrapper) wrapper.replaceWith(...wrapper.childNodes);
      }
    } else document.execCommand(command, false, this.url.trim());
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    this.closeOverlayEmitter.emit();
  }
}
