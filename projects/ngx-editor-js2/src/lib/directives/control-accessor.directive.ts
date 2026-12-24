import {
  Directive,
  ElementRef,
  forwardRef,
  HostListener,
  SecurityContext,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Directive({
  selector: '[controlAccessor]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ControlAccessorDirective),
      multi: true,
    },
  ],
})
export class ControlAccessorDirective implements ControlValueAccessor {
  private readonly sanitizer = inject(DomSanitizer);
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  defaultValue = input<string>();

  onChange: (value: any) => void = () => {};
  onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.elementRef.nativeElement.innerHTML =
      this.sanitizer.sanitize(SecurityContext.HTML, value ?? this.defaultValue() ?? '') ?? '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  @HostListener('blur')
  onBlur(): void {
    this.onTouched();
  }

  @HostListener('input')
  onInput(): void {
    this.onChange(this.elementRef.nativeElement.innerHTML);
  }
}
