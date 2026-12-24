import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  Type,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { A11yModule } from '@angular/cdk/a11y';
import { BlockComponent, SupportedBlock } from '../../ngx-editor-js2.interface';
import { describeBlock } from './block-labels';

@Component({
  selector: 'toolbar-blocks',
  imports: [MatIcon, A11yModule],
  styleUrl: './controls.css',
  template: `
    <section role="dialog" aria-label="Insert block" cdkTrapFocus class="popup">
      <header>
        <mat-icon>search</mat-icon>
        <input
          #search
          placeholder="Filter blocks"
          aria-label="Filter blocks"
          (input)="query.set(search.value)"
          (keydown.enter)="chooseFirst($event)"
        />
        <button type="button" aria-label="Close block picker" (click)="close.emit()">
          <mat-icon>close</mat-icon>
        </button>
      </header>
      <div class="grid">
        @for (block of matches(); track block.componentInstanceName) {
          <button type="button" (click)="addBlockEmitter.emit(block.component)">
            <mat-icon>{{ block.icon }}</mat-icon
            >{{ block.label }}
          </button>
        } @empty {
          <p role="status">No matching blocks</p>
        }
      </div>
    </section>
  `,
  styles: `
    section {
      width: min(844px, calc(100vw - 32px));
      max-height: min(480px, 75dvh);
      overflow: auto;
    }
    header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-bottom: var(--border);
    }
    input {
      flex: 1;
      font-weight: 400;
      font-size: 16px;
    }
    input::placeholder {
      color: var(--ngx-color-muted, #45546b);
    }
    .grid {
      padding: 16px;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      min-height: 244px;
      align-content: start;
    }
    @media (max-width: 640px) {
      .grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 430px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    .grid p {
      grid-column: 1 / -1;
    }
    section:has(input:focus) .grid:not(:hover) button:first-child {
      background: var(--ngx-color-tint, #e4ebfc);
      color: var(--ngx-color-text, #152340);
    }
    :host-context([data-ngx-theme='rewind-dark'])
      section:has(input:focus)
      .grid:not(:hover)
      button:first-child {
      color: var(--ngx-color-deep, #201749);
    }
    section:has(input:focus) .grid:not(:hover) button:first-child mat-icon {
      color: inherit;
    }
    .grid button {
      justify-content: flex-start;
      padding: 12px 16px;
      gap: 16px;
      min-height: 64px;
      overflow-wrap: anywhere;
    }
    .grid mat-icon {
      color: var(--link);
      font-size: 24px;
      width: 24px;
      height: 24px;
    }
    .grid button:is(:hover, :focus-visible) mat-icon {
      color: inherit;
    }
  `,
})
export class ToolbarBlocksComponent {
  readonly addBlockEmitter = output<Type<BlockComponent>>({ alias: 'addBlock' });
  readonly close = output<void>();
  readonly supportedBlocks = input<SupportedBlock[]>([]);
  readonly query = signal('');
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  readonly matches = computed(() => {
    const term = this.query().trim().toLowerCase();
    return this.supportedBlocks()
      .map(describeBlock)
      .filter((block) =>
        [block.name, block.label].some((name) => name.toLowerCase().includes(term))
      )
      .sort((a, b) => a.rank - b.rank);
  });
  constructor() {
    afterNextRender(() => this.search().nativeElement.focus());
  }
  chooseFirst(event: Event) {
    event.preventDefault();
    const first = this.matches()[0];
    if (first) this.addBlockEmitter.emit(first.component);
  }
}
