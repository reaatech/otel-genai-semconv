import { describe, expect, it } from 'vitest';
import { CostCalculator } from '../src/index.js';

describe('CostCalculator', () => {
  it('should calculate cost for known models', () => {
    const calculator = new CostCalculator();
    const cost = calculator.calculate({
      provider: 'openai',
      model: 'gpt-4',
      inputTokens: 1000,
      outputTokens: 500,
    });

    expect(cost.currency).toBe('USD');
    expect(cost.total).toBeGreaterThan(0);
    expect(cost.input).toBeGreaterThan(0);
    expect(cost.output).toBeGreaterThan(0);
  });

  it('should return zero for zero tokens', () => {
    const calculator = new CostCalculator();
    const cost = calculator.calculate({
      provider: 'openai',
      model: 'gpt-4',
      inputTokens: 0,
      outputTokens: 0,
    });

    expect(cost.total).toBe(0);
  });

  it('should keep custom pricing isolated from object prototypes', () => {
    const calculator = new CostCalculator();
    const pricing = { input: 0.001, output: 0.002, provider: '__proto__' as never };
    calculator.setCustomPricing('constructor', pricing);

    const cost = calculator.calculate({
      provider: '__proto__' as never,
      model: 'constructor',
      inputTokens: 1000,
      outputTokens: 1000,
    });
    expect(cost.input).toBe(0.001);
    expect(cost.output).toBe(0.002);
    const custom = calculator.getAllPricing().custom;
    const providerPricing = Object.entries(custom ?? {}).find(
      ([provider]) => provider === '__proto__',
    )?.[1];
    expect(providerPricing?.constructor).toEqual(pricing);
    expect(Object.hasOwn({}, 'polluted')).toBe(false);
  });
});
