import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { inject, Injectable } from '@angular/core';
import { filter, merge, of, take, takeUntil } from 'rxjs';
import { ToolbarInlineComponent } from '../components/toolbar-inline/toolbar-inline.component';

@Injectable({ providedIn: 'root' })
export class ToolbarInlineService {
  private readonly overlay = inject(Overlay);
  private overlayRef?: OverlayRef;

  close() {
    this.overlayRef?.dispose();
    this.overlayRef = undefined;
  }

  determineToDisplayInlineToolbarBlock(_event: Event) {
    if (this.overlayRef?.overlayElement.contains(document.activeElement)) return of(false);
    this.close();
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return of(false);
    const range = selection.getRangeAt(0);
    const node = range.commonAncestorContainer;
    const parent = node instanceof Element ? node : node.parentElement;
    if (
      !parent?.closest('ngx-editor-js2 [contenteditable]') ||
      parent.closest('.no-toolbar-inline')
    )
      return of(false);
    const ref = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.close(),
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(range.getBoundingClientRect())
        .withViewportMargin(12)
        .withPush(true)
        .withPositions([
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -8 },
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
        ]),
    });
    this.overlayRef = ref;
    const toolbar = ref.attach(new ComponentPortal(ToolbarInlineComponent));
    toolbar.setInput('selection', selection);
    merge(
      ref.backdropClick(),
      toolbar.instance.closeOverlayEmitter,
      ref.keydownEvents().pipe(filter((event) => event.key === 'Escape'))
    )
      .pipe(take(1), takeUntil(ref.detachments()))
      .subscribe(() => {
        this.close();
        selection.removeAllRanges();
      });
    return of(true);
  }
}
