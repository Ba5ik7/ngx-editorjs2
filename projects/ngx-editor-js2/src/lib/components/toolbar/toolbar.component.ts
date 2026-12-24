import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  Type,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { CdkDragHandle } from '@angular/cdk/drag-drop';
import { OverlayModule } from '@angular/cdk/overlay';
import { ToolbarBlocksComponent } from './toolbar-blocks.component';
import { firstValueFrom } from 'rxjs';
import {
  BlockComponent,
  BlockOptionAction,
  MovePositionActions,
  SupportedBlock,
  TAddBlockCallback,
} from '../../ngx-editor-js2.interface';
import { actionLabel, describeBlock } from './block-labels';

@Component({
  selector: 'toolbar',
  imports: [CdkDragHandle, MatIcon, OverlayModule, ToolbarBlocksComponent],
  styleUrl: './controls.css',
  template: `
    <div class="bar" role="group" [attr.aria-label]="label() + ' tools'">
      <button
        type="button"
        #add
        #origin="cdkOverlayOrigin"
        cdkOverlayOrigin
        aria-label="Add block below"
        title="Add block below"
        aria-haspopup="dialog"
        [attr.aria-expanded]="openBlocks()"
        (click)="openBlocks.set(true)"
      >
        <mat-icon>add</mat-icon>
      </button>
      <span class="grip" cdkDragHandle title="Drag to reorder"
        ><mat-icon>drag_indicator</mat-icon></span
      >
      @if (blockType()) {
        <span class="name">{{ label() }}</span>
        @if (blockOptionActions().length) {
          <select aria-label="Block style" (change)="handleAction(style.value)" #style>
            @for (option of blockOptionActions(); track option.action) {
              <option [value]="option.action" [selected]="selected() === option.action">
                {{ describe(option) }}
              </option>
            }
          </select>
        }
        @if (blockType() === 'ParagraphBlockComponent') {
          <div class="formats">
            @for (command of commands; track command[0]) {
              <button
                type="button"
                [attr.aria-label]="command[2]"
                [title]="command[2]"
                (mousedown)="$event.preventDefault()"
                (click)="format(command[0])"
              >
                <mat-icon>{{ command[1] }}</mat-icon>
              </button>
            }
          </div>
        }
        <div class="moves">
          <button
            type="button"
            aria-label="Move up"
            title="Move up"
            [disabled]="componentContextPositionIndex() <= 1"
            (click)="move(Position.UP)"
          >
            <mat-icon>arrow_upward</mat-icon>
          </button>
          <button
            type="button"
            aria-label="Move down"
            title="Move down"
            [disabled]="componentContextPositionIndex() >= count()"
            (click)="move(Position.DOWN)"
          >
            <mat-icon>arrow_downward</mat-icon>
          </button>
          <button
            type="button"
            class="delete"
            aria-label="Delete block"
            title="Delete block"
            [disabled]="count() <= 1"
            (click)="move(Position.DELETE)"
          >
            <mat-icon>delete</mat-icon>
          </button>
        </div>
      }
    </div>
    @if (showPresets()) {
      <div class="presets">
        @for (option of blockOptionActions(); track option.action) {
          <button
            type="button"
            [attr.aria-pressed]="selected() === option.action"
            (click)="handleAction(option.action)"
          >
            {{ describe(option) }}
          </button>
        }
      </div>
    }
    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="openBlocks()"
      [cdkConnectedOverlayHasBackdrop]="true"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayViewportMargin]="12"
      [cdkConnectedOverlayOffsetY]="8"
      cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
      (backdropClick)="close()"
      (overlayKeydown)="$event.key === 'Escape' && close()"
      (detach)="openBlocks.set(false)"
    >
      <toolbar-blocks
        [supportedBlocks]="supportedBlocks()"
        (close)="close()"
        (addBlock)="addBlock($event)"
      />
    </ng-template>
  `,
  styles: `
    :host {
      order: -1;
      margin-bottom: 18px;
      container-type: inline-size;
    }
    .bar,
    .presets,
    .moves,
    .formats,
    .grip {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }
    .bar {
      background: var(--ngx-color-surface-low, #eef1f8);
      min-height: 54px;
      padding: 6px 8px;
      gap: 4px;
      border: var(--border);
      border-radius: var(--radius);
      color: var(--ngx-color-muted, #45546b);
    }
    .bar > button {
      color: var(--link);
    }
    .grip {
      cursor: grab;
      touch-action: none;
      padding: 6px 10px 6px 4px;
      border-right: var(--border);
    }
    .name {
      color: var(--ngx-color-text, #152340);
      padding-inline: 12px;
      min-width: 20%;
    }
    select,
    .presets button {
      background: var(--surface);
      border: var(--border);
      color: var(--ngx-color-text, #152340);
      padding: 6px 12px;
    }
    select {
      min-height: 38px;
      width: min(186px, 26%);
    }
    .moves {
      margin-left: auto;
      gap: 6px;
    }
    .delete {
      color: var(--ngx-color-error, #ad2539);
    }
    .presets {
      gap: 8px;
      margin-top: 12px;
    }
    .presets button {
      flex: 0 1 126px;
    }
    .presets button[aria-pressed='true'] {
      background: var(--ngx-color-tint, #e4ebfc);
    }
    .presets button[aria-pressed='true'] {
      border-color: var(--link);
    }
    @container (max-width:795px) {
      .formats {
        order: 1;
        flex-basis: 100%;
      }
    }
    @container (max-width:560px) {
      .name {
        min-width: 0;
        padding-inline: 4px;
      }
      select {
        order: 1;
        flex: 1 0 100%;
      }
      .presets button {
        flex: 1 0 28%;
      }
      .moves {
        gap: 0;
      }
    }
  `,
})
export class ToolbarComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('add');
  readonly Position = MovePositionActions;
  readonly componentContextPositionIndex = input.required<number>();
  readonly supportedBlocks = input.required<SupportedBlock[]>();
  readonly blockOptionActions = input<BlockOptionAction[]>([]);
  readonly actionCallback = input<(action: string) => void>(() => () => {});
  readonly addBlockCallback = input.required<TAddBlockCallback>();
  readonly moveBlockPositionCallback =
    input.required<(action: MovePositionActions, index: number) => Promise<unknown>>();
  readonly blockType = input<string>();
  readonly selected = input<string>();
  readonly count = input(0);
  readonly openBlocks = signal(false);
  readonly describe = actionLabel;
  readonly label = computed(() => {
    const block = this.supportedBlocks().find(
      (item) => item.componentInstanceName === this.blockType()
    );
    return block ? describeBlock(block).label : 'Block';
  });
  readonly showPresets = computed(() =>
    [
      'HeaderBlockComponent',
      'NgxEditorJs2PanelComponent',
      'NgxEditorJs2CodemirrorComponent',
    ].includes(this.blockType() ?? '')
  );
  readonly commands = [
    ['justifyLeft', 'format_align_left', 'Align left'],
    ['justifyCenter', 'format_align_center', 'Center'],
    ['justifyRight', 'format_align_right', 'Align right'],
    ['justifyFull', 'format_align_justify', 'Justify'],
    ['insertUnorderedList', 'format_list_bulleted', 'Bulleted list'],
    ['insertOrderedList', 'format_list_numbered', 'Numbered list'],
  ];

  format(command: string) {
    const editor = this.host.nativeElement
      .closest('.ngx-editor-js2-block')
      ?.querySelector<HTMLElement>('[contenteditable]');
    if (!editor) return;
    editor.focus();
    document.execCommand(command);
    // Angular strips inline style attributes when rendering saved rich text.
    for (const element of [editor, ...editor.querySelectorAll<HTMLElement>('[style]')]) {
      if (!element.style.textAlign) continue;
      const alignment = element.style.textAlign;
      element.style.removeProperty('text-align');
      if (element === editor) {
        const wrapper = document.createElement('div');
        wrapper.setAttribute('align', alignment);
        wrapper.append(...editor.childNodes);
        editor.append(wrapper);
      } else element.setAttribute('align', alignment);
    }
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  }
  move(action: MovePositionActions) {
    void this.moveBlockPositionCallback()(action, this.componentContextPositionIndex());
  }
  handleAction(action: string) {
    this.actionCallback()(action);
  }
  addBlock(block: Type<BlockComponent>) {
    this.openBlocks.set(false);
    void firstValueFrom(this.addBlockCallback()(block, this.componentContextPositionIndex()));
  }
  close() {
    this.openBlocks.set(false);
    this.trigger().nativeElement.focus();
  }
}
