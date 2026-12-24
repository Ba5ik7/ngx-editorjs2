import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'header-block-client',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './header.css',
  template: `
    @switch (savedAction()) {
      @case ('h2') {
        <h2 [innerHTML]="value()"></h2>
      }
      @case ('h3') {
        <h3 [innerHTML]="value()"></h3>
      }
      @case ('h4') {
        <h4 [innerHTML]="value()"></h4>
      }
      @case ('h5') {
        <h5 [innerHTML]="value()"></h5>
      }
      @case ('h6') {
        <h6 [innerHTML]="value()"></h6>
      }
      @default {
        <h1 [innerHTML]="value()"></h1>
      }
    }
  `,
})
export class HeaderBlockClientComponent {
  readonly value = input.required<string>();
  readonly savedAction = input<string>();
}
