// Prepare the production output without modifying the tracked development copies.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

async function download(url, headers = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(resolve => setTimeout(resolve, attempt * 1000));
    }
  }
}

async function copyBrand(repo, id, variant, favicon) {
  // Resolve main once so a concurrent push cannot mix two versions.
  let read = path => readFile(`brand/${path}`);
  if (repo) {
    const revision = (await download(`https://api.github.com/repos/CoreMatch/${repo}/commits/main`,
      { Accept: 'application/vnd.github.sha' })).toString().trim();
    if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error(`Invalid revision for ${repo}`);
    console.log(`[brand] ${repo}@${revision}`);
    read = path => download(`https://raw.githubusercontent.com/CoreMatch/${repo}/${revision}/brand/${path}`);
  }
  const manifest = JSON.parse(await read(`${id}-manifest.json`));
  const symbol = `${id}-symbol-${variant}.svg`;
  const files = [[`svg/${symbol}`, `brand/${symbol}`], ['favicon/favicon.ico', favicon]];
  await mkdir('dist/brand', { recursive: true });
  await Promise.all(files.map(async ([source, target]) => {
    const data = await read(source);
    const hash = createHash('sha256').update(data).digest('hex');
    if (hash !== manifest.files.find(file => file.path === source)?.sha256) {
      throw new Error(`Brand manifest mismatch for ${id}/${source}`);
    }
    await writeFile(`dist/${target}`, data);
    console.log(`[brand] ${target} ${hash}`);
  }));
}

await copyBrand('Armorial-Core', 'armorial', 'primary-color', 'favicon.ico');
