import { NextResponse } from 'next/server';
import { createPublicClient, http, formatEther } from 'viem';
import { baseSepolia } from 'viem/chains';

import { POD_MARKETS } from '@/lib/podConfig';
import { PredictionMarketABI } from '@/lib/contracts';

function getRpcUrl() {
  return (
    process.env.BASE_SEPOLIA_RPC ??
    process.env.NEXT_PUBLIC_RPC_URL ??
    'https://sepolia.base.org'
  );
}

export async function GET() {
  const client = createPublicClient({
    chain: baseSepolia,
    transport: http(getRpcUrl()),
  });

  try {
    const markets = await Promise.all(
      POD_MARKETS.map(async (pod) => {
        const data = await client.readContract({
          address: pod.marketAddress,
          abi: PredictionMarketABI,
          functionName: 'markets',
          args: [0n],
        });

        const [question, yesPool, noPool, resolved, outcome] = data;

        return {
          owner: pod.owner,
          marketAddress: pod.marketAddress,
          tokenAddress: pod.tokenAddress,
          question,
          yesPool: formatEther(yesPool),
          noPool: formatEther(noPool),
          resolved,
          outcome,
        };
      }),
    );

    return NextResponse.json({ markets });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to fetch markets',
      },
      { status: 500 },
    );
  }
}
