// Real SDK integration (read-only in this local build). Imports verified
// against @ammora-protocol/sdk 0.3.9. No wallet, no signing, no RPC writes here.
import { giwaSepoliaAutoRouteDeployment, giwaSepoliaTokenLockDeployment } from "@ammora-protocol/sdk";
import { CHAIN } from "./config";

export const deployment = giwaSepoliaAutoRouteDeployment;
export const tokenLockDeployment = giwaSepoliaTokenLockDeployment;

export function assertDeployment(): void {
  if (deployment.chain.id !== CHAIN.id) throw new Error(`GIWA Sepolia (${CHAIN.id}) required, got ${deployment.chain.id}`);
  if (deployment.contracts.launch.protocolVersion !== CHAIN.protocolVersion) {
    throw new Error(`V${CHAIN.protocolVersion} Launch deployment required`);
  }
}

export function deploymentSummary() {
  assertDeployment();
  return {
    sdk: "0.3.9",
    math: "0.3.0",
    chainId: deployment.chain.id,
    chainName: deployment.chain.name,
    protocolVersion: deployment.contracts.launch.protocolVersion,
    configRegistry: deployment.contracts.launch.configRegistry,
    factory: deployment.contracts.launch.factory,
    tokenLockFactory: tokenLockDeployment.factory,
    tokenLockImplementation: tokenLockDeployment.implementation,
    tokenPolicyRegistry: tokenLockDeployment.tokenPolicyRegistry,
  };
}
