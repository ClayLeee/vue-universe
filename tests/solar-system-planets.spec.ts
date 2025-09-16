import { test, expect } from '@playwright/test';

test.describe('Solar System Planets Introduction App', () => {
  test('should display planet information and allow navigation between planets', async ({ page }) => {
    // Navigate to the Vue Universe application
    await page.goto('https://clayleee.github.io/vue-universe/');

    // Wait for the app to load and verify the title
    await expect(page).toHaveTitle('3D宇宙行星');

    // Verify loading screen appears
    await expect(page.locator('text=載入宇宙中...')).toBeVisible();

    // Verify instruction panel is visible with all controls
    await expect(page.locator('text=滾輪切換')).toBeVisible();
    await expect(page.locator('text=點擊查看')).toBeVisible();
    await expect(page.locator('text=雙擊放大')).toBeVisible();
    await expect(page.locator('text=拖動旋轉')).toBeVisible();

    // Wait for initial planet to load (should be Moon based on observations)
    await expect(page.locator('h2')).toContainText('月球');

    // Verify planet information panel displays comprehensive data
    await expect(page.locator('text=概述')).toBeVisible();
    await expect(page.locator('text=自轉速度')).toBeVisible();
    await expect(page.locator('text=直徑')).toBeVisible();
    await expect(page.locator('text=軌道週期')).toBeVisible();
    await expect(page.locator('text=自轉週期')).toBeVisible();
    await expect(page.locator('text=平均溫度')).toBeVisible();

    // Record initial planet
    const initialPlanetTitle = await page.locator('h2').textContent();

    // Test planet switching functionality using multiple wheel scrolls
    await page.evaluate(() => {
      for(let i = 0; i < 5; i++) {
        const wheelEvent = new WheelEvent('wheel', {
          deltaY: 100 * (i + 1),
          bubbles: true,
          cancelable: true
        });
        document.dispatchEvent(wheelEvent);
      }
    });

    // Wait for planet to change and verify new planet information
    await page.waitForTimeout(3000);
    const planetTitle = await page.locator('h2').textContent();
    expect(planetTitle).toMatch(/SC-\d+\s+[\u4e00-\u9fff]+/); // Match any planet with SC-XXX format and Chinese name

    // Test reverse scrolling to navigate to different planet
    await page.evaluate(() => {
      const wheelEvent = new WheelEvent('wheel', {
        deltaY: -200,
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(wheelEvent);
    });

    // Wait and verify planet information is still displayed correctly
    await page.waitForTimeout(3000);
    const newPlanetTitle = await page.locator('h2').textContent();
    expect(newPlanetTitle).toMatch(/SC-\d+\s+[\u4e00-\u9fff]+/); // Match any planet with SC-XXX format and Chinese name

    // Verify that each planet shows unique information by checking if overview text exists
    const overviewSection = page.locator('text=概述').locator('..');
    await expect(overviewSection).toBeVisible();

    // Verify rotation speed section exists and has content
    const rotationSection = page.locator('text=自轉速度').locator('..');
    await expect(rotationSection).toBeVisible();
    const rotationText = await rotationSection.textContent();
    expect(rotationText).toContain('rpm');

    // Verify diameter information section exists
    const diameterSection = page.locator('text=直徑').locator('..');
    await expect(diameterSection).toBeVisible();
    const diameterText = await diameterSection.textContent();
    expect(diameterText).toContain('公里');

    // Verify temperature information section exists
    const temperatureSection = page.locator('text=平均溫度').locator('..');
    await expect(temperatureSection).toBeVisible();
    const temperatureText = await temperatureSection.textContent();
    expect(temperatureText).toContain('°C');

    // Verify close button exists and is clickable
    const closeButton = page.getByRole('button');
    await expect(closeButton).toBeVisible();

    // Verify texture source attribution
    await expect(page.locator('text=行星紋理來源:')).toBeVisible();
    await expect(page.locator('text=Solar System Scope')).toBeVisible();
  });

  test('should support double-click to enlarge planet and drag to spin the planet', async ({ page }) => {
    // Navigate to the Vue Universe application
    await page.goto('https://clayleee.github.io/vue-universe/');

    // Wait for the app to load
    await expect(page).toHaveTitle('3D宇宙行星');
    await page.waitForTimeout(3000);

    // Get the main 3D scene area (canvas or main container)
    const sceneArea = page.locator('canvas').first();
    await expect(sceneArea).toBeVisible();

    // Test double-click functionality to enter zoom mode
    await sceneArea.dblclick();
    await page.waitForTimeout(2000);

    // Verify that double-click interaction was registered (we can't directly test zoom level,
    // but we can verify the interaction was handled)
    // The app should still be functional after double-click
    await expect(page.locator('h2')).toBeVisible();

    // Test double-click again to exit zoom mode
    await sceneArea.dblclick();
    await page.waitForTimeout(2000);

    // Verify the planet information panel is still visible after zoom interactions
    await expect(page.locator('text=概述')).toBeVisible();

    // Test drag functionality to rotate view
    const boundingBox = await sceneArea.boundingBox();
    if (boundingBox) {
      const centerX = boundingBox.x + boundingBox.width / 2;
      const centerY = boundingBox.y + boundingBox.height / 2;

      // Perform drag operation to rotate the view
      await page.mouse.move(centerX - 50, centerY);
      await page.mouse.down();
      await page.mouse.move(centerX + 50, centerY, { steps: 10 });
      await page.mouse.up();

      await page.waitForTimeout(1000);

      // Verify the app is still responsive after drag interaction
      await expect(page.locator('h2')).toBeVisible();

      // Test vertical drag as well
      await page.mouse.move(centerX, centerY - 50);
      await page.mouse.down();
      await page.mouse.move(centerX, centerY + 50, { steps: 10 });
      await page.mouse.up();

      await page.waitForTimeout(1000);
    }

    // Verify that after all interactions, the planet information is still accessible
    await expect(page.locator('text=自轉速度')).toBeVisible();
    await expect(page.locator('text=直徑')).toBeVisible();
  });

  test('should allow clicking planet to see more detailed information', async ({ page }) => {
    // Navigate to the Vue Universe application
    await page.goto('https://clayleee.github.io/vue-universe/');

    // Wait for the app to load
    await expect(page).toHaveTitle('3D宇宙行星');
    await page.waitForTimeout(3000);

    // Initially, planet information should be visible
    await expect(page.locator('h2')).toBeVisible();
    const initialPlanetName = await page.locator('h2').textContent();

    // Test clicking on the 3D scene to potentially show/hide or update planet information
    const sceneArea = page.locator('canvas').first();
    await expect(sceneArea).toBeVisible();

    // Single click on the planet/scene
    await sceneArea.click();
    await page.waitForTimeout(2000);

    // Verify that planet information is still displayed and accessible after click
    await expect(page.locator('h2')).toBeVisible();
    await expect(page.locator('text=概述')).toBeVisible();

    // Verify that all detailed information sections are visible
    await expect(page.locator('text=自轉速度')).toBeVisible();
    await expect(page.locator('text=直徑')).toBeVisible();
    await expect(page.locator('text=軌道週期')).toBeVisible();
    await expect(page.locator('text=自轉週期')).toBeVisible();
    await expect(page.locator('text=平均溫度')).toBeVisible();

    // Test clicking on different areas of the scene
    const boundingBox = await sceneArea.boundingBox();
    if (boundingBox) {
      // Click on different quadrants
      await page.mouse.click(boundingBox.x + boundingBox.width * 0.3, boundingBox.y + boundingBox.height * 0.3);
      await page.waitForTimeout(1000);

      await page.mouse.click(boundingBox.x + boundingBox.width * 0.7, boundingBox.y + boundingBox.height * 0.7);
      await page.waitForTimeout(1000);
    }

    // Verify that after various click interactions, the information panel remains functional
    await expect(page.locator('h2')).toBeVisible();
    const finalPlanetName = await page.locator('h2').textContent();

    // The planet information should be consistently displayed
    expect(finalPlanetName).toMatch(/SC-\d+\s+[\u4e00-\u9fff]+/); // Match any planet with SC-XXX format and Chinese name

    // Verify close button functionality
    const closeButton = page.getByRole('button');
    await expect(closeButton).toBeVisible();
    await closeButton.click();
    await page.waitForTimeout(1000);

    // After clicking close, the information panel should still be present but might change state
    await expect(page.locator('h2')).toBeVisible();
  });

    test('should integrate all interaction features: wheel scroll, double-click zoom, drag rotation, and click information', async ({ page }) => {
    // Navigate to the Vue Universe application
    await page.goto('https://clayleee.github.io/vue-universe/');

    // Wait for the app to load
    await expect(page).toHaveTitle('3D宇宙行星');
    await page.waitForTimeout(3000);

    const sceneArea = page.locator('canvas').first();
    await expect(sceneArea).toBeVisible();

    // Step 1: Use wheel scroll to change planets
    await page.evaluate(() => {
      const wheelEvent = new WheelEvent('wheel', {
        deltaY: 200,
        bubbles: true,
        cancelable: true
      });
      document.dispatchEvent(wheelEvent);
    });
    await page.waitForTimeout(1500);

    // Step 2: Double-click to zoom in
    await sceneArea.dblclick();
    await page.waitForTimeout(1000);

    // Step 3: Drag to rotate view
    const boundingBox = await sceneArea.boundingBox();
    if (boundingBox) {
      const centerX = boundingBox.x + boundingBox.width / 2;
      const centerY = boundingBox.y + boundingBox.height / 2;

      await page.mouse.move(centerX - 20, centerY - 20);
      await page.mouse.down();
      await page.mouse.move(centerX + 20, centerY + 20, { steps: 5 });
      await page.mouse.up();
    }
    await page.waitForTimeout(500);

    // Step 4: Click to ensure information is still accessible
    await sceneArea.click();
    await page.waitForTimeout(500);

    // Step 5: Double-click again to zoom out
    await sceneArea.dblclick();
    await page.waitForTimeout(1000);

    // Verify that all interactions worked and the app is still functional
    await expect(page.locator('h2')).toBeVisible();
    await expect(page.locator('text=概述')).toBeVisible();
    await expect(page.locator('text=自轉速度')).toBeVisible();

    // Verify we can still see planet information after all interactions
    const finalPlanetName = await page.locator('h2').textContent();
    expect(finalPlanetName).toMatch(/SC-\d+\s+[\u4e00-\u9fff]+/); // Match any planet with SC-XXX format and Chinese name

    // Verify all instruction elements are still visible
    await expect(page.locator('text=滾輪切換')).toBeVisible();
    await expect(page.locator('text=點擊查看')).toBeVisible();
    await expect(page.locator('text=雙擊放大')).toBeVisible();
    await expect(page.locator('text=拖動旋轉')).toBeVisible();
  });
});
