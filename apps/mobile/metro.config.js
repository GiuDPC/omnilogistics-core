const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// This project is in apps/mobile, set projectRoot correctly
const projectRoot = __dirname;

const config = getDefaultConfig(projectRoot);

// Prevent Metro from looking at parent directories
config.watchFolders = [];
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
