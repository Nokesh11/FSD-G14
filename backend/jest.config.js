// jest.config.js
export default {
  transform: {
    '^.+\\.[t|j]sx?$': 'babel-jest',  // Transform JS/TS using Babel
  },
  transformIgnorePatterns: [
    '/node_modules/',  // Ensure node_modules are not transformed
  ],
};
