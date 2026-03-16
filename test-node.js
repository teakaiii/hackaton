// Test if Node.js modules are accessible
console.log('Testing Node.js accessibility...');

try {
    // Test if we can require express
    const express = require('express');
    console.log('✅ Express module found:', express);
    
    // Test if we can require path
    const path = require('path');
    console.log('✅ Path module found:', path);
    
    // Test if we can require fs
    const fs = require('fs');
    console.log('✅ FS module found:', fs);
    
    console.log('✅ All Node.js core modules working!');
    
} catch (error) {
    console.error('❌ Error requiring modules:', error.message);
    console.log('This suggests Node.js is not properly installed or PATH is incorrect');
}

// Test npm
const { exec } = require('child_process');

exec('npm --version', (error, stdout, stderr) => {
    if (error) {
        console.error('❌ npm not found:', error.message);
    } else {
        console.log('✅ npm version:', stdout.trim());
    }
});

console.log('');
console.log('If you see this output, Node.js and npm are working correctly.');
console.log('If you see errors, there might be PATH issues.');
