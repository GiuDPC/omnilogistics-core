const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Root project for OmniLogistics
const projectRoot = __dirname;
const mobileRoot = path.join(projectRoot, 'apps/mobile');

const config = getDefaultConfig(mobileRoot);

// Set project root to mobile folder
config.projectRoot = mobileRoot;

// Watch only the mobile folder
config.watchFolders = [mobileRoot];

// Resolve node_modules from mobile folder
config.resolver.nodeModulesPaths = [
  path.join(mobileRoot, 'node_modules'),
];

module.exports = config;
