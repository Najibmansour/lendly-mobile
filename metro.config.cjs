const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// ❌ DO NOT TOUCH resolver unless needed
module.exports = withNativeWind(config, {
  input: "./src/app/global.css",
});
