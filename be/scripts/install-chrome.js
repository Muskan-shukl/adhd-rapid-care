#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');

console.log('🚀 Setting up Chrome for Puppeteer...');

const platform = os.platform();
const isLinux = platform === 'linux';
const isWindows = platform === 'win32';
const isMacOS = platform === 'darwin';

try {
  if (isLinux) {
    console.log('📦 Installing Chrome on Linux...');
    
    // Try different installation methods
    try {
      // Method 1: Using apt (Ubuntu/Debian)
      console.log('Trying apt installation...');
      execSync('sudo apt update', { stdio: 'inherit' });
      execSync('sudo apt install -y wget gnupg', { stdio: 'inherit' });
      execSync('wget -q -O - https://dl.google.com/linux/linux_signing_key.pub | sudo apt-key add -', { stdio: 'inherit' });
      execSync('sudo sh -c \'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list\'', { stdio: 'inherit' });
      execSync('sudo apt update', { stdio: 'inherit' });
      execSync('sudo apt install -y google-chrome-stable', { stdio: 'inherit' });
      
      console.log('✅ Chrome installed successfully via apt');
    } catch (aptError) {
      console.log('❌ apt installation failed, trying yum...');
      
      // Method 2: Using yum (CentOS/RHEL)
      try {
        execSync('sudo yum install -y wget', { stdio: 'inherit' });
        execSync('sudo wget -O /etc/yum.repos.d/google-chrome.repo https://dl.google.com/linux/chrome/rpm/stable/x86_64/google-chrome.repo', { stdio: 'inherit' });
        execSync('sudo yum install -y google-chrome-stable', { stdio: 'inherit' });
        
        console.log('✅ Chrome installed successfully via yum');
      } catch (yumError) {
        console.log('❌ yum installation failed, trying direct download...');
        
        // Method 3: Direct download
        execSync('wget -O /tmp/google-chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb', { stdio: 'inherit' });
        execSync('sudo dpkg -i /tmp/google-chrome.deb', { stdio: 'inherit' });
        execSync('sudo apt-get install -f', { stdio: 'inherit' });
        
        console.log('✅ Chrome installed successfully via direct download');
      }
    }
  } else if (isMacOS) {
    console.log('📦 Installing Chrome on macOS...');
    execSync('brew install --cask google-chrome', { stdio: 'inherit' });
    console.log('✅ Chrome installed successfully on macOS');
  } else if (isWindows) {
    console.log('📦 On Windows, please install Chrome manually from https://www.google.com/chrome/');
  }

  // Install Puppeteer browsers as fallback
  console.log('📦 Installing Puppeteer browsers...');
  execSync('npx puppeteer browsers install chrome', { stdio: 'inherit' });
  
  console.log('✅ Setup completed successfully!');
  
  // Test the installation
  console.log('🧪 Testing Chrome installation...');
  const testScript = `
    const puppeteer = require('puppeteer');
    const getPuppeteerConfig = () => {
      const fs = require('fs');
      let config = {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      };
      
      const chromePaths = [
        '/usr/bin/google-chrome-stable',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium-browser',
        '/usr/bin/chromium'
      ];
      
      for (const chromePath of chromePaths) {
        if (fs.existsSync(chromePath)) {
          config.executablePath = chromePath;
          break;
        }
      }
      
      return config;
    };
    
    (async () => {
      try {
        const browser = await puppeteer.launch(getPuppeteerConfig());
        const page = await browser.newPage();
        await page.goto('data:text/html,<h1>Test</h1>');
        await browser.close();
        console.log('✅ Chrome test successful!');
      } catch (error) {
        console.error('❌ Chrome test failed:', error.message);
      }
    })();
  `;
  
  fs.writeFileSync('/tmp/test-chrome.js', testScript);
  execSync('node /tmp/test-chrome.js', { stdio: 'inherit' });
  fs.unlinkSync('/tmp/test-chrome.js');
  
} catch (error) {
  console.error('❌ Installation failed:', error.message);
  console.log('\n📋 Manual installation steps:');
  console.log('1. Install Chrome manually on your server');
  console.log('2. Run: npx puppeteer browsers install chrome');
  console.log('3. Set SERVER_ENV=true in your environment variables');
  process.exit(1);
} 