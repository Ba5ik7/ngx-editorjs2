import { ComponentRef, Directive, effect, inject, input, ViewContainerRef } from '@angular/core';
import { Observable } from 'rxjs';
import { ToolFabService } from '../services/tool-fab.service';
import { ToolbarComponent } from '../components/toolbar/toolbar.component';
import { BlockOptionAction, MovePositionActions } from '../ngx-editor-js2.interface';

export type ToolbarComponentRef = Observable<ComponentRef<ToolbarComponent>>;

@Directive({ selector: '[toolbarFab]' })
export class ToolbarFabDirective {
  private readonly tools = inject(ToolFabService);
  private readonly container = inject(ViewContainerRef);
  readonly autofocus = input<boolean>();
  readonly blockOptionActions = input<BlockOptionAction[]>();
  readonly actionCallback = input.required<(action: string) => void>();
  readonly componentContextPositionIndex = input.required<number>();
  readonly formControlName = input<string>();
  readonly blockId = input<string>();

  constructor() {
    // Keep the same view and focus when a block moves or its style changes.
    const toolbar = this.container.createComponent(ToolbarComponent);
    toolbar.setInput('addBlockCallback', this.tools.addBlock);
    toolbar.setInput('moveBlockPositionCallback', (action: MovePositionActions, index: number) =>
      this.tools.move(action, index, this.blockId() ?? this.formControlName()!)
    );
    effect(() => {
      const id = this.blockId() ?? this.formControlName();
      const instance = this.tools.editor.blockMovementService.componentRefMap.get(
        id ?? ''
      )?.instance;
      toolbar.setInput('componentContextPositionIndex', this.componentContextPositionIndex() + 1);
      toolbar.setInput('supportedBlocks', this.tools.blocks());
      toolbar.setInput('blockOptionActions', this.blockOptionActions() ?? []);
      toolbar.setInput('actionCallback', this.actionCallback());
      toolbar.setInput('blockType', instance?.componentInstanceName);
      toolbar.setInput('selected', instance?.savedAction());
      toolbar.setInput('count', this.tools.editor.blockMovementService.count());
    });
  }
}
