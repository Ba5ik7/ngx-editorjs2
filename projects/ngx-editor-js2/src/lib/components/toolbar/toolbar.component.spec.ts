import { TestBed } from '@angular/core/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { of } from 'rxjs';
import { ToolbarComponent } from './toolbar.component';

describe('ToolbarComponent icons', () => {
  it.each([
    ['Angular Material default', 'material-icons'],
    ['Workshop default', 'material-symbols-outlined'],
  ])('renders the add and drag icons with the %s', (_, fontClass) => {
    TestBed.configureTestingModule({ imports: [ToolbarComponent] });
    if (fontClass === 'material-symbols-outlined') {
      TestBed.inject(MatIconRegistry).setDefaultFontSetClass(
        fontClass,
        'mat-ligature-font'
      );
    }

    const fixture = TestBed.createComponent(ToolbarComponent);
    fixture.componentRef.setInput('componentContextPositionIndex', 0);
    fixture.componentRef.setInput('supportedBlocks', []);
    fixture.componentRef.setInput('addBlockCallback', () => of(undefined));
    fixture.componentRef.setInput('moveBlockPositionCallback', () => of(undefined));
    fixture.detectChanges();

    const toolbar: HTMLElement = fixture.nativeElement;
    const icons = Array.from(toolbar.querySelectorAll('mat-icon'));
    expect(icons.map((icon) => icon.textContent?.trim())).toEqual([
      'add',
      'drag_indicator',
    ]);
    for (const icon of icons) {
      expect(icon.classList.contains(fontClass)).toBe(true);
      expect(icon.classList.contains('mat-ligature-font')).toBe(true);
    }
  });
});
