#!/bin/bash
echo "Patching jcenter() references in node_modules..."
find node_modules -name "build.gradle" -type f -exec sed -i '' 's/jcenter()/mavenCentral()/g' {} \;
echo "✅ Patching complete!"
