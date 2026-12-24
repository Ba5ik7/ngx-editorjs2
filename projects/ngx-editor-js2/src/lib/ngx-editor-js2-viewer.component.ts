import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HeaderBlockClientComponent } from './components/blocks/header-block-client.component';
import { ParagraphBlockClientComponent } from './components/blocks/paragraph-block-client.component';
import type { NgxEditorJsBlock, NgxEditorJsBlockClients } from './ngx-editor-js2.interface';

const builtInClients: NgxEditorJsBlockClients = {
  HeaderBlockComponent: HeaderBlockClientComponent,
  ParagraphBlockComponent: ParagraphBlockClientComponent,
};

@Component({
  selector: 'ngx-editor-js2-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgComponentOutlet],
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 28px;
      overflow-wrap: anywhere;
    }
    .block-placeholder {
      margin: 0;
      padding: 20px;
      border-radius: var(--ngx-radius, 10px);
      background: var(--ngx-color-surface-low, #eef1f8);
      color: var(--ngx-color-muted, #45546b);
    }
  `,
  template: `
    @for (block of orderedBlocks(); track block.key) {
      @if (clients().get(block.componentInstanceName); as client) {
        @if (block.inputs) {
          <ng-container [ngComponentOutlet]="client" [ngComponentOutletInputs]="block.inputs" />
        } @else {
          <p class="block-placeholder">Invalid block content</p>
        }
      } @else {
        <p class="block-placeholder">Unsupported block</p>
      }
    }
  `,
})
export class NgxEditorJs2ViewerComponent {
  readonly blocks = input<readonly NgxEditorJsBlock[] | null>(null);
  readonly customClients = input<NgxEditorJsBlockClients>({});

  protected readonly orderedBlocks = computed(() => {
    const occurrences = new Map<string, number>();
    return (this.blocks() ?? [])
      .map((block) => {
        const id = typeof block?.blockId === 'string' ? block.blockId : '';
        const occurrence = occurrences.get(id) ?? 0;
        occurrences.set(id, occurrence + 1);

        return {
          key: `${occurrence}:${id}`,
          sortIndex: Number.isFinite(block?.sortIndex) ? block.sortIndex : Infinity,
          componentInstanceName: block?.componentInstanceName,
          inputs:
            typeof block?.dataClean === 'string'
              ? {
                  value: block.dataClean,
                  savedAction:
                    typeof block.savedAction === 'string' ? block.savedAction : undefined,
                }
              : null,
        };
      })
      .sort((a, b) => a.sortIndex - b.sortIndex);
  });

  protected readonly clients = computed(
    () => new Map(Object.entries({ ...this.customClients(), ...builtInClients }))
  );
}
