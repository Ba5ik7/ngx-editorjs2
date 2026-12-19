import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'header-block-client',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: block; }
    :is(h1, h2, h3, h4, h5, h6) { margin: 0; }
    h1 { font: var(--mat-sys-display-large, revert); }
    h2 { font: var(--mat-sys-display-medium, revert); }
    h3 { font: var(--mat-sys-display-small, revert); }
    h4 { font: var(--mat-sys-headline-large, revert); }
    h5 { font: var(--mat-sys-headline-medium, revert); }
    h6 { font: var(--mat-sys-headline-small, revert); }
  `,
  template: `
    @switch (savedAction()) {
      @case ('h2') { <h2 [innerHTML]="value()"></h2> }
      @case ('h3') { <h3 [innerHTML]="value()"></h3> }
      @case ('h4') { <h4 [innerHTML]="value()"></h4> }
      @case ('h5') { <h5 [innerHTML]="value()"></h5> }
      @case ('h6') { <h6 [innerHTML]="value()"></h6> }
      @default { <h1 [innerHTML]="value()"></h1> }
    }
  `,
})
export class HeaderBlockClientComponent {
  readonly value = input.required<string>();
  readonly savedAction = input<string>();
}
