async (page) => {
  const categories = [
    'line-storage',
    'hook-boxes',
    'lure-storage',
    'tools',
    'tackle-bags',
    'waterproof',
    'electronics',
  ];
  const categoryCounts = {};

  for (const category of categories) {
    await page.goto(`http://127.0.0.1:4173/shop?cat=${category}`);
    await page.waitForFunction(
      () => !document.body.innerText.includes('Loading gear')
    );
    categoryCounts[category] = await page.locator('article').count();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173/shop');
  await page.waitForFunction(
    () => document.querySelectorAll('article').length === 140
  );
  const mobile = await page.evaluate(() => ({
    products: document.querySelectorAll('article').length,
    filterButton: Boolean(
      document.querySelector('button[aria-label="Open filters"]')
    ),
    brokenImages: Array.from(document.images).filter(
      (image) => image.complete && image.naturalWidth === 0
    ).length,
    horizontalOverflow:
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  }));

  await page.goto(
    'http://127.0.0.1:4173/product/philips-led-inspection-lamps-lpl38x1-rch6-compact-pocket-and-headlamp-32126648'
  );
  const detail = {
    heading: await page.locator('h1').textContent(),
    galleryImages: await page
      .locator('[aria-label="Product gallery"] img')
      .count(),
  };

  return { categoryCounts, mobile, detail };
}
