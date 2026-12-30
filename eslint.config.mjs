export default [{
 files:['*.js','*.mjs','*-test.cjs'],
 languageOptions:{parserOptions:{ecmaFeatures:{globalReturn:true}}},
 rules:{
  'no-dupe-keys':'error','no-dupe-args':'error','no-unreachable':'error',
  'no-const-assign':'error','no-cond-assign':['error','except-parens'],
  'no-func-assign':'error','no-invalid-regexp':'error','no-unsafe-finally':'error',
  'no-dupe-else-if':'error','no-sparse-arrays':'error','no-self-assign':'error',
  'valid-typeof':'error','use-isnan':'error','no-unexpected-multiline':'error'
 }
},{ files:['tick.js'],languageOptions:{sourceType:'commonjs'} }]
