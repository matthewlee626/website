import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import test from 'node:test';
import { ESLint } from 'eslint';

test('each shared component has an indexed guide linking its source and showing usage', () => {
  const index = readFileSync('ui-skill.md', 'utf8');
  for (const file of readdirSync('components', { recursive: true })) {
    if (!file.endsWith('.tsx')) continue;
    const guide = join('components', file.replace(/\.tsx$/, '.md'));
    const text = readFileSync(guide, 'utf8');
    assert.ok(index.includes(`](${guide.replaceAll('\\', '/')})`), `Index ${guide} in ui-skill.md`);
    assert.ok(text.includes(`](${basename(file)})`), `Link the source in ${guide}`);
    assert.match(text, /```tsx\n[\s\S]+?\n```/, `Show usage in ${guide}`);
  }
});

test('lint catches shared component overrides while allowing layout and third-party styles', async () => {
  const [result] = await new ESLint().lintText(`
    import { PageHeading as Heading } from '@/components/ui/page-heading';
    import { TextLink } from '../components/text-link';
    import Link from 'next/link';
    export default function Example() {
      return <div className="mb-6">
        <Heading variant="title">Library</Heading>
        <Heading style={{ color: 'red' }}>Library</Heading>
        <TextLink href="/library" className="custom">Books</TextLink>
        <Link href="/" className="home">Home</Link>
      </div>;
    }
  `, { filePath: 'app/example.tsx' });
  const errors = result.messages.filter(message => message.ruleId === 'ui/no-style-overrides');
  assert.deepEqual(errors.map(error => error.line), [8, 9]);
});
