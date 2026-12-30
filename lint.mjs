import path from 'node:path';

const componentRoot = path.join(import.meta.dirname, 'components') + path.sep;
const overrides = new Set(['className', 'style', 'headerClassName']);

export const noStyleOverrides = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      override: 'Move {{prop}} to a layout wrapper or add a variant to the shared component. See ui-skill.md.',
    },
  },
  create(context) {
    const components = new Set();
    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        const target = source.startsWith('@/')
          ? path.resolve(import.meta.dirname, source.slice(2))
          : path.resolve(path.dirname(context.filename), source);
        if (!target.startsWith(componentRoot) || !/^(?:@\/|\.)/.test(source)) return;
        for (const specifier of node.specifiers) components.add(specifier.local.name);
      },
      JSXOpeningElement(node) {
        const name = node.name.type === 'JSXMemberExpression' ? node.name.object : node.name;
        if (!components.has(name.name)) return;
        for (const attribute of node.attributes) {
          if (attribute.type !== 'JSXAttribute' || !overrides.has(attribute.name.name)) continue;
          context.report({ node: attribute, messageId: 'override', data: { prop: attribute.name.name } });
        }
      },
    };
  },
};
