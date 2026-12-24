import type { BlockOptionAction, SupportedBlock } from '../../ngx-editor-js2.interface';

const catalog: Record<string, [string, string]> = {
  HeaderBlockComponent: ['Header', 'title'],
  ParagraphBlockComponent: ['Paragraph', 'text_fields'],
  NgxEditorJs2BlockquotesComponent: ['Blockquotes', 'format_quote'],
  NgxEditorJs2PanelComponent: ['Panel', 'info'],
  NgxEditorJs2CodemirrorComponent: ['CodeMirror', 'code'],
  NgxEditorJs2ImageComponent: ['Image', 'image'],
  NgxEditorJs2MermaidjsComponent: ['MermaidJS', 'device_hub'],
  NgxEditorJs2MfeLoaderComponent: ['MFE Loader', 'apps'],
  NgxEditorJs2PopQuizComponent: ['Pop Quiz', 'help'],
};

export function describeBlock(block: SupportedBlock) {
  const [label, icon] = catalog[block.componentInstanceName] ?? [block.name, 'widgets'];
  const rank = Object.keys(catalog).indexOf(block.componentInstanceName);
  return { ...block, label, icon, rank: rank < 0 ? Infinity : rank };
}

const labels: Record<string, string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  json: 'JSON',
  css: 'CSS',
  html: 'HTML',
  'flex-start': 'Left',
  'flex-end': 'Right',
  'title-small': 'Title small',
  'title-medium': 'Title medium',
  'title-large': 'Title large',
};

export function actionLabel({ action, text }: BlockOptionAction) {
  return (
    labels[action] ?? text ?? action.charAt(0).toUpperCase() + action.slice(1).replaceAll('-', ' ')
  );
}
