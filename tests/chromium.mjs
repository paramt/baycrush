import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Use CHROME for a custom executable or install chromium via Playwright.
const platformBrowser = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const path = process.env.CHROME || platformBrowser
export const browser = await chromium.launch({
  executablePath:existsSync(path)?path:undefined, args:['--enable-unsafe-swiftshader']
})
export const capturePath = name=>join(tmpdir(),'baycrush-'+name+'.png')
