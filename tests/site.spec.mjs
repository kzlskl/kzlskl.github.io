import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('navigation, responsive layout and accessibility',async({page})=>{
 for(const path of ['/','/workshop/','/notebook/','/shelf/']){
  await page.goto(path);
  await expect(page.locator('main h1')).toHaveCount(1);
  await expect(page.locator('nav a[aria-current="page"]')).toHaveAttribute('href',path);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(results.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
});
test('theme switches and persists',async({page})=>{
 await page.emulateMedia({colorScheme:'light'});
 await page.goto('/');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 await page.getByRole('button',{name:'Switch to light theme'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
});
test('keyboard skip link and feeds',async({page,request})=>{
 await page.goto('/');
 await page.keyboard.press('Tab');
 await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
 for(const path of ['/rss.xml','/sitemap.xml','/404.html']) expect((await request.get(path)).ok()).toBeTruthy();
});

test('capture visual review in both themes',async({page},testInfo)=>{
 for(const theme of ['light','dark']){
  await page.emulateMedia({colorScheme:theme});
  for(const path of ['/','/workshop/','/notebook/','/shelf/']){
   await page.goto(path);
   await page.screenshot({path:testInfo.outputPath(theme+'-'+(path.split('/')[1]||'home')+'.png'),fullPage:true,animations:'disabled'});
  }
 }
});

