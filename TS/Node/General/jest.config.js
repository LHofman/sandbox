const { createDefaultPreset } = require("ts-jest");

const tsJestTransformCfg = createDefaultPreset().transform;

/** @type {import("jest").Config} **/
module.exports = {
  testEnvironment: "node",
  globalSetup: "<rootDir>/src/testing/Database/globalSetup.ts",
  globalTeardown: "<rootDir>/src/testing/Database/globalTeardown.ts",
  transform: {
    ...tsJestTransformCfg,
  },
};