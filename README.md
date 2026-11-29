# CHAIN POP

Release 1 demo frontend. **Every wallet, token and person in it is invented.** Strategy: `docs/STRATEGY.md`.

    npm install
    npm run dev        # http://localhost:3000
    npm test
    npm run typecheck
    npm run build

- `src/lib/provider.ts`: the only door to chain data. Live adapters plug in here.
- `src/lib/wallet/classify.ts`: personality rules (deterministic, provisional thresholds).
- `src/lib/facts.ts`, `src/components/Truth.tsx`: values carry a source and time.
- `src/messages/{en,id}.json`: copy. Tests fail if the keys differ.
- Live keys go in `.env.local` (see `.env.example`); never commit them.
