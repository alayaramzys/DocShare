#!/bin/bash

echo "Checking TypeScript files for Java code..."
echo "=========================================="

# Find all TypeScript/JSX files in src directory
find src -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" | while read file; do
    echo "Checking: $file"
    
    # Check for Java package declaration
    if head -n 5 "$file" | grep -q "^package "; then
        echo "❌ ERROR: Java code found in $file"
        echo "First 5 lines:"
        head -n 5 "$file"
        echo "------------------------------------------"
    else
        echo "✅ OK: No Java code found"
    fi
done

echo "=========================================="
echo "Check complete!"