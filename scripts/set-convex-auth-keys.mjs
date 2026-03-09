import { spawnSync } from "node:child_process";
import { exportJWK, exportPKCS8, generateKeyPair } from "jose";

async function main() {
  const { privateKey, publicKey } = await generateKeyPair("RS256", {
    extractable: true,
  });
  const jwtPrivateKey = (await exportPKCS8(privateKey))
    .trimEnd()
    .replace(/\n/g, " ");
  const jwks = JSON.stringify({
    keys: [{ use: "sig", ...(await exportJWK(publicKey)) }],
  });

  for (const [name, value] of Object.entries({
    JWT_PRIVATE_KEY: jwtPrivateKey,
    JWKS: jwks,
  })) {
    const result = spawnSync(
      process.platform === "win32" ? "npx.cmd" : "npx",
      ["convex", "env", "set", name],
      {
        input: value,
        stdio: ["pipe", "inherit", "inherit"],
      },
    );

    if (result.status !== 0) {
      process.exit(result.status ?? 1);
    }
  }

  console.log("Configured JWT_PRIVATE_KEY and JWKS for the active Convex deployment.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
