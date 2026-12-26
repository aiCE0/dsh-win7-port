import os from 'node:os';

/**
 * Windows 7 has no nested Job Objects. DSH's default Windows subprocess path
 * creates the target suspended, then calls AssignProcessToJobObject. When the
 * DSH host already belongs to a Job (as it does here), that call fails with
 * Win32 error 5 on Windows 7, breaking pwsh, glob, and grep.
 *
 * DSH already ships a supported fallback (Node child_process + taskkill) for
 * hosts where the Job runner is unavailable. Its capability probe only tests
 * that a Job can be created, which succeeds on Windows 7, so the fallback is
 * never selected. Select it explicitly on Windows versions without nested
 * jobs; leave every other platform and mode untouched.
 */

export const name = 'dsh-win7-compat';
export const inject = ['subprocess'];

const PATCH = Symbol.for('@local/dsh-win7-compat.subprocess-patch');

function lacksNestedJobs() {
  if (process.platform !== 'win32') return false;
  const [major, minor] = os.release().split('.').map(Number);
  return Number.isFinite(major) && Number.isFinite(minor)
    && (major < 6 || (major === 6 && minor <= 1));
}

export function apply(ctx) {
  if (!lacksNestedJobs()) return;
  const subprocess = ctx.subprocess;
  if (!subprocess || typeof subprocess.selectContainmentMode !== 'function') {
    ctx.logger?.warn?.('dsh-win7-compat: subprocess service has no selectContainmentMode; nothing patched');
    return;
  }
  if (subprocess[PATCH]) return;

  const original = subprocess.selectContainmentMode;
  const patched = function selectContainmentMode(kind) {
    if (kind === 'ordinary' && process.platform === 'win32') return 'fallback';
    return original.call(this, kind);
  };
  Object.defineProperty(subprocess, PATCH, { value: true, configurable: true });
  subprocess.selectContainmentMode = patched;
  ctx.effect(() => () => {
    if (subprocess.selectContainmentMode === patched) delete subprocess.selectContainmentMode;
    delete subprocess[PATCH];
  });
  ctx.logger?.info?.(`dsh-win7-compat: using fallback subprocess containment on Windows ${os.release()}`);
}
