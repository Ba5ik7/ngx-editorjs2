import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const paragraphStyles = ['small', 'medium', 'large', 'title-small', 'title-medium', 'title-large'];

@Component({
  selector: 'paragraph-block-client',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: block; }
    .small { font: var(--mat-sys-body-small, 0.875em/1.5 system-ui); }
    .medium { font: var(--mat-sys-body-medium, inherit); }
    .large { font: var(--mat-sys-body-large, 1.125em/1.5 system-ui); }
    .title-small { font: var(--mat-sys-title-small, 500 1em/1.5 system-ui); }
    .title-medium { font: var(--mat-sys-title-medium, 500 1.125em/1.5 system-ui); }
    .title-large { font: var(--mat-sys-title-large, 500 1.375em/1.5 system-ui); }
  `,
  template: `<p [class]="paragraphStyle()" [innerHTML]="value()"></p>`,
})
export class ParagraphBlockClientComponent {
  readonly value = input.required<string>();
  readonly savedAction = input<string>();
  protected readonly paragraphStyle = computed(() => {
    const action = this.savedAction();
    return action && paragraphStyles.includes(action) ? action : 'medium';
  });
}
