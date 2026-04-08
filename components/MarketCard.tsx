'use client';

import {
  Transaction,
  TransactionButton,
  TransactionSponsor,
  TransactionStatus,
  TransactionStatusAction,
  TransactionStatusLabel,
} from '@coinbase/onchainkit/transaction';
import type { useAccount } from 'wagmi';
import { useReadContracts } from 'wagmi';
import { encodeFunctionData, formatEther, parseEther } from 'viem';

import type { PodMarket } from '@/lib/podConfig';
import { ERC20ABI, PredictionMarketABI } from '@/lib/contracts';

interface MarketCardProps {
  pod: PodMarket;
  account: ReturnType<typeof useAccount>;
}

const VOTE_AMOUNT = parseEther('10');

export function MarketCard({ pod, account }: MarketCardProps) {
  const marketContract = {
    address: pod.marketAddress,
    abi: PredictionMarketABI,
    functionName: 'markets' as const,
    args: [0n],
  } as const;

  const hasVotedContract = account.address
    ? ({
        address: pod.marketAddress,
        abi: PredictionMarketABI,
        functionName: 'hasVoted' as const,
        args: [0n, account.address],
      } as const)
    : null;

  const { data, isPending } = useReadContracts({
    contracts: hasVotedContract
      ? [marketContract, hasVotedContract]
      : [marketContract],
  });

  const marketRead = data?.[0];
  const hasVotedRead = data?.[1];

  const marketTuple =
    marketRead?.status === 'success' ? marketRead.result : undefined;
  const question =
    typeof marketTuple?.[0] === 'string' ? marketTuple[0] : null;
  const yesPool =
    typeof marketTuple?.[1] === 'bigint' ? marketTuple[1] : 0n;
  const noPool =
    typeof marketTuple?.[2] === 'bigint' ? marketTuple[2] : 0n;
  const resolved =
    typeof marketTuple?.[3] === 'boolean' ? marketTuple[3] : false;

  const hasVoted =
    hasVotedRead?.status === 'success'
      ? (hasVotedRead.result as boolean)
      : false;

  const totalPool = yesPool + noPool;
  const yesPercent =
    totalPool > 0n ? Number((yesPool * 100n) / totalPool) : 50;
  const noPercent = 100 - yesPercent;

  const voteYesCalls = [
    {
      to: pod.tokenAddress,
      data: encodeFunctionData({
        abi: ERC20ABI,
        functionName: 'approve',
        args: [pod.marketAddress, VOTE_AMOUNT],
      }),
    },
    {
      to: pod.marketAddress,
      data: encodeFunctionData({
        abi: PredictionMarketABI,
        functionName: 'vote',
        args: [0n, true, VOTE_AMOUNT],
      }),
    },
  ];

  const voteNoCalls = [
    {
      to: pod.tokenAddress,
      data: encodeFunctionData({
        abi: ERC20ABI,
        functionName: 'approve',
        args: [pod.marketAddress, VOTE_AMOUNT],
      }),
    },
    {
      to: pod.marketAddress,
      data: encodeFunctionData({
        abi: PredictionMarketABI,
        functionName: 'vote',
        args: [0n, false, VOTE_AMOUNT],
      }),
    },
  ];

  const displayQuestion =
    isPending && !question ? 'Loading…' : question ?? 'Unable to load market';

  return (
    <div className="border border-gray-700 rounded-xl p-5 flex flex-col space-y-4 bg-gray-900/50">
      <div className="text-sm text-gray-400">{pod.owner}&apos;s Market</div>

      <div className="text-lg font-semibold">{displayQuestion}</div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-green-400">Yes {yesPercent}%</span>
          <span className="text-red-400">No {noPercent}%</span>
        </div>
        <div className="w-full h-3 bg-red-500/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all"
            style={{ width: `${yesPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>{formatEther(yesPool)} tokens</span>
          <span>{formatEther(noPool)} tokens</span>
        </div>
      </div>

      {resolved ? (
        <div className="text-center text-yellow-400 text-sm font-medium">
          Market Resolved
        </div>
      ) : hasVoted ? (
        <div className="text-center text-gray-400 text-sm">Already voted</div>
      ) : !account.address ? (
        <div className="text-center text-gray-500 text-sm">Connect wallet</div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-3">
          <Transaction calls={voteYesCalls}>
            <TransactionButton text="Vote Yes (10 Tokens)" />
            <TransactionSponsor />
            <TransactionStatus>
              <TransactionStatusLabel />
              <TransactionStatusAction />
            </TransactionStatus>
          </Transaction>
          <Transaction calls={voteNoCalls}>
            <TransactionButton text="Vote No (10 Tokens)" />
            <TransactionSponsor />
            <TransactionStatus>
              <TransactionStatusLabel />
              <TransactionStatusAction />
            </TransactionStatus>
          </Transaction>
        </div>
      )}
    </div>
  );
}
