const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function recordDemo() {
  const demoDir = path.join(__dirname, 'demo-lars');
  const outputDir = path.join(__dirname, 'demo-output');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Launch VS Code with the extension
  const userDataDir = path.join(__dirname, '.vscode-test');
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    args: [
      `--load-extension=${__dirname}`,
      `--disable-extensions-except=${__dirname}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1400,900',
      '--force-device-scale-factor=1'
    ],
    viewport: { width: 1280, height: 720 }
  });

  const page = context.pages()[0] || await context.newPage();
  
  // Navigate to a file explorer view
  await page.goto('vscode://file/' + demoDir);
  await page.waitForTimeout(2000);

  // Record the demo
  const videoPath = path.join(outputDir, 'demo.webm');
  
  // Start recording
  await context.tracing.start({ 
    screenshots: true, 
    snapshots: true,
    sources: true
  });

  try {
    // Step 1: Show the demo files in explorer
    await page.waitForSelector('[data-testid="explorer-view"]', { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1000);

    // Step 2: Select multiple log files
    const files = ['app1.log', 'nginx-access.log', 'syslog.log.gz'];
    for (const file of files) {
      try {
        await page.click(`text=${file}`, { modifiers: ['Control'] });
        await page.waitForTimeout(300);
      } catch (e) {
        console.log(`Could not click ${file}:`, e.message);
      }
    }
    await page.waitForTimeout(1000);

    // Step 3: Right-click and select "Log Trace: Merge Selected Files"
    try {
      await page.click('text=app1.log', { button: 'right' });
      await page.waitForTimeout(500);
      await page.click('text=Log Trace: Merge Selected Files');
    } catch (e) {
      console.log('Context menu failed:', e.message);
      // Try command palette
      await page.keyboard.press('Control+Shift+P');
      await page.waitForTimeout(500);
      await page.keyboard.type('Log Trace: Merge Selected Files');
      await page.waitForTimeout(500);
      await page.keyboard.press('Enter');
    }
    await page.waitForTimeout(3000);

    // Step 4: Show the result
    await page.waitForSelector('.monaco-editor', { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(2000);

    // Step 5: Try with pattern
    await page.keyboard.press('Control+Shift+P');
    await page.waitForTimeout(500);
    await page.keyboard.type('Log Trace: Merge Files with Pattern');
    await page.waitForTimeout(500);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    await page.keyboard.type('req-abc123');
    await page.waitForTimeout(500);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);

  } finally {
    await context.tracing.stop({ path: path.join(outputDir, 'trace.zip') });
    await context.close();
  }

  console.log('Demo recording completed');
}

recordDemo().catch(console.error);