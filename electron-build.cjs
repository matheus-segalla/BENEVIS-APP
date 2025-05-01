
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Path to the original package.json and electron package.json
const packageJsonPath = path.join(__dirname, 'package.json');
const electronPackageJsonPath = path.join(__dirname, 'package.electron.json');

// Backup the original package.json
console.log('Backing up package.json...');
fs.copyFileSync(packageJsonPath, `${packageJsonPath}.backup`);

try {
  // Read the original package.json and electron package.json
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const electronPackageJson = JSON.parse(fs.readFileSync(electronPackageJsonPath, 'utf8'));
  
  // Merge the scripts from electron package.json into the original package.json
  packageJson.scripts = { ...packageJson.scripts, ...electronPackageJson.scripts };
  
  // Write the modified package.json
  console.log('Adding electron build scripts to package.json...');
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  
  // Run the electron:build script
  console.log('Running electron build...');
  execSync('npm run electron:build', { stdio: 'inherit' });
  
} catch (error) {
  console.error('Error during build:', error);
} finally {
  // Restore the original package.json
  console.log('Restoring original package.json...');
  fs.copyFileSync(`${packageJsonPath}.backup`, packageJsonPath);
  fs.unlinkSync(`${packageJsonPath}.backup`);
}

console.log('Build process completed.');
