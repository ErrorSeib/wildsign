/**
 * Build the Android debug APK.
 *
 * `npx cap sync android` copies `dist/` into the native project, and Gradle then
 * packages it. Gradle needs a JDK and the Android SDK, and neither is assumed:
 * this script says exactly what is missing instead of failing inside Gradle with
 * "unsupported class file major version".
 *
 *   npm run android:apk            # build the web app, sync, assembleDebug
 *   npm run android:apk -- --sync  # reuse the current dist/ (no rebuild)
 *
 * JAVA_HOME and ANDROID_HOME must be set. On the owner's machine:
 *
 *   JAVA_HOME=C:\Android\Android Studio\jbr     (JDK 17-21; Android Studio's 25
 *                                                is too new for Gradle 8.11)
 *   ANDROID_HOME=C:\Android\sdk
 *
 * The output is android/app/build/outputs/apk/debug/app-debug.apk. Debug builds
 * are signed with the local debug key: installable, not distributable.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const REUSE = process.argv.includes('--sync');
const root = resolve(import.meta.dirname, '..');
const android = resolve(root, 'android');
const apk = resolve(android, 'app/build/outputs/apk/debug/app-debug.apk');

function die(message) {
  console.error(`android:apk: ${message}`);
  process.exit(1);
}

function run(command, args, options = {}) {
  // `cmd.exe /c` rather than `shell: true`: same effect for .bat/.cmd wrappers,
  // without handing Node a concatenated command line.
  const [file, argv] =
    process.platform === 'win32' && /\.(bat|cmd)$/i.test(command)
      ? [process.env.COMSPEC ?? 'cmd.exe', ['/c', command, ...args]]
      : [command, args];
  const result = spawnSync(file, argv, { stdio: 'inherit', cwd: root, ...options });
  if (result.status !== 0) die(`${command} ${args.join(' ')} exited ${result.status}`);
}

const javaHome = process.env.JAVA_HOME;
const sdk = process.env.ANDROID_HOME ?? process.env.ANDROID_SDK_ROOT;
if (!javaHome) die('JAVA_HOME is not set. Point it at a JDK 17-21 (see the header of this script).');
if (!existsSync(javaHome)) die(`JAVA_HOME does not exist: ${javaHome}`);
if (!sdk) die('ANDROID_HOME (or ANDROID_SDK_ROOT) is not set. Point it at the Android SDK.');
if (!existsSync(sdk)) die(`ANDROID_HOME does not exist: ${sdk}`);
if (!existsSync(resolve(android, 'gradlew'))) die('android/ has no Gradle wrapper — run `npx cap add android` first.');

const java = resolve(javaHome, 'bin', process.platform === 'win32' ? 'java.exe' : 'java');
if (!existsSync(java)) die(`no java in JAVA_HOME (${javaHome})`);
const version = spawnSync(java, ['-version'], { encoding: 'utf8' }).stderr.split('\n')[0];
console.log(`android:apk: ${version} | SDK ${sdk}`);

if (!REUSE) run(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build']);
run(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['cap', 'sync', 'android']);

// An absolute path: cmd.exe does not search the working directory for a bare
// `gradlew.bat`, and the wrapper is not on PATH.
const wrapper = resolve(android, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew');
run(wrapper, ['assembleDebug', '--no-daemon'], {
  cwd: android,
  env: { ...process.env, ANDROID_HOME: sdk, ANDROID_SDK_ROOT: sdk },
});

if (!existsSync(apk)) die(`Gradle succeeded but there is no APK at ${apk}`);
const size = statSync(apk).size;
console.log(`android:apk: ${apk} — ${(size / 1024 / 1024).toFixed(2)} MB`);
console.log('android:apk: debug-signed. `adb install -r` the file above.');
