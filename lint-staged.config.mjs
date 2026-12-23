// Revisa solo los archivos que entran en el commit.
const config = {
  "*.{js,mjs,cjs,ts,tsx,mts}": ["eslint --fix --max-warnings 0", "prettier --write"],
  "*.{json,md,yml,yaml,css}": "prettier --write",
};

export default config;
