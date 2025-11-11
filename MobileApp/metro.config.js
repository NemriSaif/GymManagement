const { getDefaultConfig } = require('expo/metro-config');

// Apply Metro web patch for symbolication issues
if (process.env.EXPO_PUBLIC_PLATFORM === 'web') {
  console.log('Applying Metro web patches...');
  require('./metro-web-patch.js');
} else {
  console.log('Not applying Metro web patches - platform:', process.env.EXPO_PUBLIC_PLATFORM);
}

const config = getDefaultConfig(__dirname);

// For web builds, completely disable Metro symbolication and error reporting
if (process.env.EXPO_PUBLIC_PLATFORM === 'web') {
  console.log('Applying Metro web patches...');
  require('./metro-web-patch.js');

  // Override Metro's server creation to disable symbolication
  const originalCreateServer = config.server?.enhanceMiddleware;
  config.server = {
    ...config.server,
    enhanceMiddleware: (middleware) => {
      return (req, res, next) => {
        // Block all symbolication requests at the middleware level
        if (req.url && req.url.includes('/symbolicate')) {
          console.log('Blocking Metro symbolication request for web');
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify([]));
          return;
        }

        // Block error reporting requests
        if (req.url && req.url.includes('/errors')) {
          res.statusCode = 200;
          res.end();
          return;
        }

        try {
          return middleware(req, res, next);
        } catch (error) {
          // Suppress all Metro errors silently for web
          console.warn('Metro error suppressed for web build');
          return;
        }
      };
    },
  };

  // Disable source maps and other problematic features
  config.transformer = {
    ...config.transformer,
    enableBabelRCLookup: false,
    minifierPath: 'metro-minify-uglify',
    minifierConfig: {
      // Disable source maps in minification
      sourceMap: false,
    },
  };

  // Disable Metro's file watching for problematic files
  config.watchFolders = [];
  config.resolver = {
    ...config.resolver,
    blockList: [
      /node_modules\/.*\/__tests__\/.*/,
      /node_modules\/.*\/test\/.*/,
      /.*\.test\.*/,
      /.*\.spec\.*/,
    ],
  };

  // Add custom reporter to suppress Metro errors
  config.reporter = {
    update: (event) => {
      // Suppress Metro error events for web
      if (event.type === 'error' || event.type === 'warning') {
        if (event.error && event.error.message && (
          event.error.message.includes('<anonymous>') ||
          event.error.message.includes('ENOENT')
        )) {
          console.warn('Metro error suppressed by reporter');
          return;
        }
      }
      // Use default reporter for other events
      require('metro/src/lib/reporting').update(event);
    },
  };

  // Override Metro's symbolication to prevent ENOENT errors
  const originalSymbolicate = require('metro/src/Server').prototype._symbolicate;
  require('metro/src/Server').prototype._symbolicate = function(stack, callback) {
    // For web builds, return empty symbolication to prevent file access errors
    if (process.env.EXPO_PUBLIC_PLATFORM === 'web') {
      console.log('Metro symbolication bypassed for web build');
      callback(null, []);
      return;
    }
    // Use original symbolication for other platforms
    return originalSymbolicate.call(this, stack, callback);
  };
}

module.exports = config;