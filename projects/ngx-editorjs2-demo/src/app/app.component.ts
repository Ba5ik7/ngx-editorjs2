import { Component, computed, signal } from '@angular/core';
import {
  NgxEditorJs2Component,
  NgxEditorJs2ViewerComponent,
  type NgxEditorJsBlock,
} from 'ngx-editor-js2';
import { MatIcon } from '@angular/material/icon';
import { asapScheduler, observeOn, take, type Observable } from 'rxjs';
import { illustrations } from './illustrations';
import { createDocument, samples, type Sample } from './samples';

const themes = {
  'academy-light': 'Academy · Light',
  'academy-dark': 'Academy · Dark',
  'rewind-light': 'Rewind · Light',
  'rewind-dark': 'Rewind · Dark',
};
type Theme = keyof typeof themes;
const themeKey = 'ngx-editorjs2-demo-theme';

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(themeKey);
    if (saved && Object.hasOwn(themes, saved)) return saved as Theme;
  } catch {
    // Storage can be unavailable in embedded demos.
  }
  return 'academy-light';
}

@Component({
  selector: 'app-root',
  imports: [MatIcon, NgxEditorJs2Component, NgxEditorJs2ViewerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly themes = Object.entries(themes);
  readonly theme = signal(initialTheme());
  readonly artwork = computed(() =>
    this.theme().startsWith('academy') ? illustrations.academy : illustrations.rewind
  );
  readonly samples = (Object.keys(samples) as Sample[]).filter((name) => name !== 'Blank document');
  readonly title = signal<Sample>('Templates & bindings');
  readonly blocks = signal(createDocument(this.title()));
  readonly preview = signal(this.blocks());
  readonly empty = computed(() =>
    this.preview().every(
      (block) => block.componentInstanceName === 'ParagraphBlockComponent' && !block.dataClean
    )
  );
  readonly learner = signal(false);
  readonly snapshot = signal(0);
  readonly previous = signal<{ title: Sample; blocks: NgxEditorJsBlock[] } | null>(null);
  private pending: Sample | 'download' = 'download';

  constructor() {
    document.documentElement.dataset['ngxTheme'] = this.theme();
  }

  changeTheme(value: string) {
    if (!Object.hasOwn(themes, value)) return;
    this.theme.set(value as Theme);
    document.documentElement.dataset['ngxTheme'] = value;
    try {
      localStorage.setItem(themeKey, value);
    } catch {
      // The selection still applies for this session.
    }
  }

  loadSample(select: HTMLSelectElement) {
    const sample = this.samples.find((name) => name === select.value);
    if (sample) this.request(sample);
    select.value = '';
  }

  request(action: Sample | 'download') {
    this.pending = action;
    this.snapshot.update((id) => id + 1);
  }

  // Use the editor's immediate snapshot, even before its debounced preview updates.
  onSnapshot(source: Observable<NgxEditorJsBlock[]>) {
    const action = this.pending;
    source.pipe(take(1), observeOn(asapScheduler)).subscribe((blocks) => {
      if (action === 'download') {
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(blocks, null, 2)], { type: 'application/json' })
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = 'lesson.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }
      this.previous.set({ title: this.title(), blocks });
      this.open(action, createDocument(action));
    });
  }

  restore() {
    const previous = this.previous();
    if (previous) {
      this.open(previous.title, previous.blocks);
      this.previous.set(null);
    }
  }

  private open(title: Sample, blocks: NgxEditorJsBlock[]) {
    this.title.set(title);
    this.blocks.set(blocks);
    this.preview.set(blocks);
    this.learner.set(false);
  }
}
