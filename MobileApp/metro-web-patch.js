// Metro symbolication patch for web builds
// This file patches Metro's Server to prevent ENOENT errors on web

const path = require('path');
const fs = require('fs');

console.log('Loading Metro web patch...');

// Store original methods
const originalGetCodeFrame = require('metro/src/Server').getCodeFrame;
const originalSymbolicate = require('metro/src/Server').prototype._symbolicate;

// Override getCodeFrame to handle anonymous files
require('metro/src/Server').getCodeFrame = function(filePath, lineNumber, column) {
  // For web builds, skip symbolication for anonymous files
  if (process.env.EXPO_PUBLIC_PLATFORM === 'web' && filePath === '<anonymous>') {
    console.log('Skipping symbolication for anonymous file on web');
    return '';
  }

  try {
    return originalGetCodeFrame.call(this, filePath, lineNumber, column);
  } catch (error) {
    if (process.env.EXPO_PUBLIC_PLATFORM === 'web') {
      console.warn('Metro getCodeFrame error suppressed for web:', error.message);
      return '';
    }
    throw error;
  }
};

// Override _symbolicate to prevent file access errors
require('metro/src/Server').prototype._symbolicate = function(stack, callback) {
  // For web builds, return empty result to prevent file access
  if (process.env.EXPO_PUBLIC_PLATFORM === 'web') {
    console.log('Metro symbolication bypassed for web build');
    callback(null, []);
    return;
  }

  // Use original symbolication for other platforms
  return originalSymbolicate.call(this, stack, callback);
};

// Also override the processRequest method to block symbolication requests
const originalProcessRequest = require('metro/src/Server').prototype._processRequest;
require('metro/src/Server').prototype._processRequest = function(req, res) {
  // Block symbolication requests for web
  if (process.env.EXPO_PUBLIC_PLATFORM === 'web' && req.url && req.url.includes('/symbolicate')) {
    console.log('Blocking symbolication request for web');
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify([]));
    return;
  }

  // Use original processing for other requests
  return originalProcessRequest.call(this, req, res);
};

console.log('Metro web patch applied successfully');