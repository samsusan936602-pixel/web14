import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..');

export const requiredRoutes = [
  'privacy',
  'terms',
  'refund',
  'shipping',
  'cookies',
  'accessibility',
  'contact',
];

export const requiredProductionEnv = [
  'NEXT_PUBLIC_COMPANY_DBA_NAME',
  'NEXT_PUBLIC_COMPANY_LEGAL_NAME',
  'NEXT_PUBLIC_COMPANY_ADDRESS',
  'NEXT_PUBLIC_SUPPORT_EMAIL',
  'NEXT_PUBLIC_PRIVACY_EMAIL',
  'NEXT_PUBLIC_ACCESSIBILITY_EMAIL',
  'NEXT_PUBLIC_SUPPORT_PHONE',
];

const prohibitedText = [
  {
    rule: 'claim.fixed-tax',
    pattern: /(?:CO|Colorado)[^\n]{0,20}2\.9%|tax\s*\(CO\s*2\.9%\)/i,
  },
  {
    rule: 'claim.unsupported',
    pattern: /lifetime repair|designed and tested (?:in colorado|on our)|built in colorado|colorado field tested/i,
  },
  {
    rule: 'claim.payment',
    pattern: /accepted payments/i,
  },
  {
    rule: 'text.trademark-symbol',
    pattern: /[®™]/,
  },
  {
    rule: 'text.mojibake',
    pattern: /\uFFFD|[庐鈩漏]|鈥|攆|檔|脳/,
  },
  {
    rule: 'contact.placeholder',
    pattern: /\.example\b/i,
  },
  {
    rule: 'text.internal-state',
    pattern: /\b(?:preview|prototype|mock)\b|pending launch|before launch|production publication/i,
  },
];

const invalidOperationalValue = (value) =>
  !value ||
  /\.example\b/i.test(value) ||
  /^\s*\[.*\]\s*$/.test(value) ||
  /\b(?:todo|tbd|placeholder|pending)\b/i.test(value);

export function validateCommerceInput({
  mode = 'preview',
  env = {},
  publicTextEntries = [],
  routes = [],
}) {
  const errors = [];
  const warnings = [];

  for (const [file, text] of publicTextEntries) {
    for (const { rule, pattern } of prohibitedText) {
      if (pattern.test(text)) {
        errors.push({ rule, file, detail: `Matched ${pattern}` });
      }
    }
  }

  for (const route of requiredRoutes) {
    if (!routes.includes(route)) {
      errors.push({
        rule: 'route.missing',
        file: `src/app/${route}/page.tsx`,
        detail: `Required route /${route} is missing.`,
      });
    }
  }

  const missingOperationalFields = requiredProductionEnv.filter((name) =>
    invalidOperationalValue(env[name])
  );

  if (mode === 'production') {
    for (const name of missingOperationalFields) {
      errors.push({
        rule: 'production.config',
        file: '.env',
        detail: `${name} must contain a real production value.`,
      });
    }
    if (env.NEXT_PUBLIC_LEGAL_REVIEWED !== 'true') {
      errors.push({
        rule: 'production.legal-review',
        file: '.env',
        detail: 'NEXT_PUBLIC_LEGAL_REVIEWED must be true after attorney review.',
      });
    }
    if (env.NEXT_PUBLIC_LIVE_PAYMENTS_ENABLED !== 'true') {
      errors.push({
        rule: 'production.payment',
        file: '.env',
        detail: 'Live payment integration must be enabled for production.',
      });
    }
    if (env.NEXT_PUBLIC_DESTINATION_TAX_ENABLED !== 'true') {
      errors.push({
        rule: 'production.tax',
        file: '.env',
        detail: 'Destination-aware tax calculation must be enabled for production.',
      });
    }
  } else {
    for (const name of missingOperationalFields) {
      warnings.push({
        rule: 'preview.config',
        file: '.env',
        detail: `${name} remains pending before production.`,
      });
    }
  }

  return { errors, warnings };
}

async function listPublicTextFiles(directory) {
  const entries = [];
  for (const name of await readdir(directory)) {
    const file = path.join(directory, name);
    const info = await stat(file);
    if (info.isDirectory()) {
      entries.push(...(await listPublicTextFiles(file)));
    } else if (
      /\.(?:ts|tsx|json)$/.test(name) &&
      !/\.test\.[^.]+$/.test(name)
    ) {
      entries.push(file);
    }
  }
  return entries;
}

export async function validateProject({
  root = projectRoot,
  env = process.env,
} = {}) {
  const scanRoots = [
    path.join(root, 'src', 'app'),
    path.join(root, 'src', 'components'),
  ];
  const files = (
    await Promise.all(scanRoots.map((directory) => listPublicTextFiles(directory)))
  ).flat();
  files.push(
    path.join(root, 'src', 'lib', 'data', 'real-products.generated.json')
  );

  const publicTextEntries = await Promise.all(
    files.map(async (file) => [
      path.relative(root, file),
      await readFile(file, 'utf8'),
    ])
  );
  const routes = [];
  for (const route of requiredRoutes) {
    try {
      await stat(path.join(root, 'src', 'app', route, 'page.tsx'));
      routes.push(route);
    } catch {
      // Missing routes are reported by the pure validator.
    }
  }

  return validateCommerceInput({
    mode: env.NEXT_PUBLIC_SITE_MODE === 'production' ? 'production' : 'preview',
    env,
    publicTextEntries,
    routes,
  });
}

async function main() {
  const { errors, warnings } = await validateProject();

  for (const warning of warnings) {
    console.warn(`WARN ${warning.rule}: ${warning.detail}`);
  }
  for (const error of errors) {
    console.error(`ERROR ${error.rule} in ${error.file}: ${error.detail}`);
  }

  if (errors.length) {
    console.error(`Commerce validation failed with ${errors.length} error(s).`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Commerce validation passed with ${warnings.length} preview warning(s).`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
