import { Component, input, signal } from '@angular/core';
import { ControlAccessorDirective } from '../../directives/control-accessor.directive';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AutofocusDirective } from '../../directives/autofocus.directive';
import { ToolbarFabDirective } from '../../directives/toolbar-fab.directive';
import { CleanPasteDataDirective } from '../../directives/clean-paste-data.directive';
import { BlockComponent, BlockOptionAction } from '../../ngx-editor-js2.interface';
import { NgTemplateOutlet } from '@angular/common';
import { CdkDrag } from '@angular/cdk/drag-drop';

@Component({
  selector: 'header-block',
  host: { class: 'cdk-drag-animating' },
  hostDirectives: [CdkDrag],
  imports: [
    ReactiveFormsModule,
    ControlAccessorDirective,
    AutofocusDirective,
    ToolbarFabDirective,
    CleanPasteDataDirective,
    NgTemplateOutlet,
  ],
  template: `
    <ng-container
      toolbarFab
      [blockId]="formControlName()"
      [actionCallback]="actionCallbackBind"
      [blockOptionActions]="blockOptionActions()"
      [componentContextPositionIndex]="sortIndex()"
    />
    @switch (savedAction()) {
      @case ('h1') {
        <h1>
          <ng-container *ngTemplateOutlet="sharedHeaderTemplate"></ng-container>
        </h1>
      }
      @case ('h2') {
        <h2>
          <ng-container *ngTemplateOutlet="sharedHeaderTemplate"></ng-container>
        </h2>
      }
      @case ('h3') {
        <h3>
          <ng-container *ngTemplateOutlet="sharedHeaderTemplate"></ng-container>
        </h3>
      }
      @case ('h4') {
        <h4>
          <ng-container *ngTemplateOutlet="sharedHeaderTemplate"></ng-container>
        </h4>
      }
      @case ('h5') {
        <h5>
          <ng-container *ngTemplateOutlet="sharedHeaderTemplate"></ng-container>
        </h5>
      }
      @case ('h6') {
        <h6>
          <ng-container *ngTemplateOutlet="sharedHeaderTemplate"></ng-container>
        </h6>
      }
    }

    <ng-template [formGroup]="formGroup()" #sharedHeaderTemplate>
      <span
        controlAccessor
        cleanPasteData
        contentEditable
        [defaultValue]="formGroup().get(formControlName())?.value"
        [autofocus]="autofocus()"
        [formControlName]="formControlName()"
      ></span>
    </ng-template>
  `,
  styleUrl: './header.css',
})
export class HeaderBlockComponent implements BlockComponent {
  sortIndex = input<number>(0);
  componentInstanceName = 'HeaderBlockComponent';
  autofocus = input<boolean>(true);
  formGroup = input.required<FormGroup>();
  formControlName = input.required<string>();
  blockOptionActions = input<BlockOptionAction[]>([
    { action: 'h1', text: 'H1' },
    { action: 'h2', text: 'H2' },
    { action: 'h3', text: 'H3' },
    { action: 'h4', text: 'H4' },
    { action: 'h5', text: 'H5' },
    { action: 'h6', text: 'H6' },
  ]);

  savedAction = signal<string>('h1');
  actionCallbackBind = this.actionCallback.bind(this);

  actionCallback(selectedAction: string, updateFormValue = true) {
    this.savedAction.set(selectedAction);
    updateFormValue && this.formGroup().updateValueAndValidity();
  }
}
