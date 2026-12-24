import type { NgxEditorJsBlock } from 'ngx-editor-js2';

type Example = [component: string, style: string, value: string];

const lesson: Example[] = [
  ['HeaderBlockComponent', 'h2', 'From component to screen'],
  [
    'ParagraphBlockComponent',
    'medium',
    'Text interpolation displays a component value in the template. When the value changes, Angular updates the text that the learner sees.',
  ],

  ['HeaderBlockComponent', 'h3', 'Read a value'],
  [
    'ParagraphBlockComponent',
    'medium',
    'Start with a property called <strong>title</strong>. Give it the value <em>Learn Angular</em>. Place {{ title }} inside a heading in your template.',
  ],
  ['HeaderBlockComponent', 'h3', 'Try it yourself'],
  [
    'ParagraphBlockComponent',
    'medium',
    'Change the title to <strong>Build a course card</strong>. Which part of the page updates?',
  ],
];

const alternate: Example[] = [
  ['HeaderBlockComponent', 'h1', 'Course guide'],
  ['ParagraphBlockComponent', 'large', 'A short introduction sets the context for the course.'],
  ['HeaderBlockComponent', 'h2', 'Module overview'],
  [
    'ParagraphBlockComponent',
    'medium',
    'Select text in the editor to try bold, italics and links.',
  ],
  ['HeaderBlockComponent', 'h3', 'Practice'],
  [
    'ParagraphBlockComponent',
    'small',
    'Use the block toolbar to move this note or change its size.',
  ],
];

export const samples = {
  'Templates & bindings': lesson,
  'Text styles': alternate,
  'Blank document': [['ParagraphBlockComponent', 'medium', '']],
} satisfies Record<string, Example[]>;

export type Sample = keyof typeof samples;

export function createDocument(name: Sample): NgxEditorJsBlock[] {
  return samples[name].map(([componentInstanceName, savedAction, dataClean], sortIndex) => ({
    blockId: name.replace(/[^a-z]/gi, '') + '-' + sortIndex,
    sortIndex,
    componentInstanceName,
    savedAction,
    dataClean,
  }));
}
