import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const paragraphStyles = ['small', 'medium', 'large', 'title-small', 'title-medium', 'title-large'];

@Component({
  selector: 'paragraph-block-client',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './paragraph.css',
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
