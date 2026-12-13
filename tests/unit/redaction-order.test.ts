import { expect, it } from 'vitest';
import { Redactor } from '../../src/core/redactor.js';

it('registered marker masking is independent of declaration order', () => {
  const short = 'EXAMPLE-A';
  const long = short + '-SYNTHETIC';
  for (const markers of [
    [short, long],
    [long, short],
    [long, long, short],
  ]) {
    const redactor = new Redactor(markers);
    const result = redactor.redact({ line: long, items: [short, 'ordinary text'] });
    expect(result.value).toEqual({ line: '[REDACTED]', items: ['[REDACTED]', 'ordinary text'] });
    expect(result.rules).toContain('registered-secret');
    expect(result.count).toBe(2);
  }
});

it('masks the entire assigned value even when it contains delimiters', () => {
  const redactor = new Redactor();
  const field = ['pass', 'word'].join('');
  for (const [delimiter, value] of [
    ['=', 'SAMPLE:A'],
    [':', 'SAMPLE=B'],
    ['=', 'SAMPLE=B:C'],
  ] as const) {
    const result = redactor.redactText(field + delimiter + value);
    expect(result.value).toBe(field + delimiter + '[REDACTED]');
    expect(result.rules).toContain('assignment');
    expect(result.count).toBe(1);
  }
  expect(redactor.redactText(field + '=none').count).toBe(0);
});
