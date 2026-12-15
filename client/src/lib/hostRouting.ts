const PLATFORM_HOSTS = new Set(["localhost", "127.0.0.1", "nsos.top", "www.nsos.top", "staging.nsos.top", "nsos.enzonic.dev", "nsosstaging.enzonic.dev"]);
const LEGACY_DEVELOPMENT_HOST_SUFFIXES = [".manus.computer", ".manus.space"];

export function isNsosPlatformHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  return PLATFORM_HOSTS.has(host) || host.endsWith(".vercel.app") ||
    LEGACY_DEVELOPMENT_HOST_SUFFIXES.some(suffix => host.endsWith(suffix));
}

/** Enzonic Deploy staging hosts (e.g. nsosstaging.enzonic.dev). */
export function isEnzonicStagingHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  return host === "enzonic.dev" || host.endsWith(".enzonic.dev");
}
