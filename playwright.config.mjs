import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir:'./tests', reporter:'list', use:{baseURL:'http://127.0.0.1:4321',trace:'retain-on-failure'},
 webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4321',url:'http://127.0.0.1:4321',reuseExistingServer:false},
 projects:[{name:'desktop',use:{browserName:'chromium',viewport:{width:1440,height:900}}},{name:'mobile',use:{browserName:'chromium',viewport:{width:375,height:812},isMobile:true,hasTouch:true}}]
});
