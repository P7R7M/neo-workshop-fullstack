export type PodMarket = {
  owner: string;
  marketAddress: `0x${string}`;
  tokenAddress: `0x${string}`;
};

export const POD_MARKETS: PodMarket[] = [
  // Collect addresses from your pod-mates and add them here!
  // Example:
  {
    owner: "Param",
    marketAddress: "0x402e6e5b99981c092Accfd71D7512a7dcFD5B5dA",
    tokenAddress: "0x67A55a0F197b58CD85436dA5E9Cd4fC70065BD73",
  },
  {
    owner: "Jason",
    marketAddress: "0x5cc77776D69b7acd23dA0A8d97aE9Cb897BF2597",
    tokenAddress: "0x404A69c31E03dc0dE8ca76c2764E05b2Db502a9b",
  },
  {
    owner: "Rayyan",
    marketAddress: "0x400848e86891AE69EAEa61b970b189D45A05f223",
    tokenAddress: "0x4d01c236c3f8295c43Cf77666C9d6495AFEEbD84",
    }
];
