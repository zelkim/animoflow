// Stub: every rule exists and reports nothing.
const silent = { meta: { type: 'problem', schema: false }, create: () => ({}) };
export default {
  rules: { 'no-raw-ui': silent, 'no-off-system-values': silent, 'no-vague-copy': silent, 'test-standard': silent },
};
