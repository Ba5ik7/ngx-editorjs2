import { inject, Injectable, Type } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { lastValueFrom, switchMap } from 'rxjs';
import { EditorJsService } from './editor-js.service';
import { NgxEditorJs2Service } from './ngx-editor-js2.service';
import { BlockComponent, MovePositionActions } from '../ngx-editor-js2.interface';

@Injectable({ providedIn: 'root' })
export class ToolFabService {
  readonly editor = inject(EditorJsService);
  readonly blocks = toSignal(inject(NgxEditorJs2Service).supportedBlocks$, { requireSync: true });

  readonly addBlock = (block: Type<BlockComponent>, index: number) =>
    this.editor
      .createNgxEditorJsBlockWithComponent(block, index)
      .pipe(switchMap((value) => this.editor.addBlockComponent(value)));

  move(action: MovePositionActions, index: number, id: string) {
    return lastValueFrom(this.editor.determineMovePositionAction(action, index, id));
  }
}
