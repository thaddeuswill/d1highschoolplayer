#!/usr/bin/env python3
"""Recruiting funnel calibrator.

Reads trackers/contacts.csv and blends your real results with the PRIOR
reply/offer rates from 08-probabilities.md (Bayesian Beta update), then
tells you how many more sends you need to hit a goal.

Usage:
    python3 tools/funnel.py                      # uses trackers/contacts.csv
    python3 tools/funnel.py path/to/contacts.csv --goal-replies 10 --goal-offers 1

contacts.csv needs columns: tier (reach|target|foundation), reply_received (yes/no),
outcome (free text; the word "offer" counts as an offer). Rows are one send each.
"""
import argparse, csv, random, statistics, sys

# PRIORS: planning estimates, NOT measured data. Replace as your data grows.
# (reply_rate, offer_rate_per_school_contacted_over_a_year). prior_strength = pseudo-sends.
PRIORS = {
    "reach":      {"reply": 0.15, "offer": 0.02},
    "target":     {"reply": 0.32, "offer": 0.08},
    "foundation": {"reply": 0.50, "offer": 0.20},
}
PRIOR_STRENGTH = 10  # how many "virtual sends" the prior is worth


def beta_interval(a, b, lo=0.1, hi=0.9, n=20000, seed=1):
    rnd = random.Random(seed)
    xs = sorted(rnd.betavariate(a, b) for _ in range(n))
    return xs[int(lo * n)], xs[int(hi * n)]


def posterior(successes, trials, prior_rate):
    a = prior_rate * PRIOR_STRENGTH + successes
    b = (1 - prior_rate) * PRIOR_STRENGTH + (trials - successes)
    return a, b


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv", nargs="?", default="trackers/contacts.csv")
    ap.add_argument("--goal-replies", type=int, default=10)
    ap.add_argument("--goal-offers", type=int, default=1)
    args = ap.parse_args()

    counts = {t: {"sends": 0, "replies": 0, "offers": 0} for t in PRIORS}
    try:
        with open(args.csv, newline="") as f:
            for row in csv.DictReader(f):
                t = (row.get("tier") or "").strip().lower()
                if t not in counts:
                    continue
                counts[t]["sends"] += 1
                if (row.get("reply_received") or "").strip().lower() in ("y", "yes", "true", "1"):
                    counts[t]["replies"] += 1
                if "offer" in (row.get("outcome") or "").lower():
                    counts[t]["offers"] += 1
    except FileNotFoundError:
        sys.exit(f"No file at {args.csv}")

    print(f"{'tier':<11}{'sends':>6}{'replies':>8}{'offers':>7} | {'reply rate (80% range)':<26}{'offer rate (80% range)':<26}")
    exp_reply_per_send = {}
    for t, c in counts.items():
        ra, rb = posterior(c["replies"], c["sends"], PRIORS[t]["reply"])
        oa, ob = posterior(c["offers"], c["sends"], PRIORS[t]["offer"])
        rm, om = ra / (ra + rb), oa / (oa + ob)
        rlo, rhi = beta_interval(ra, rb)
        olo, ohi = beta_interval(oa, ob)
        exp_reply_per_send[t] = (rm, om)
        print(f"{t:<11}{c['sends']:>6}{c['replies']:>8}{c['offers']:>7} | "
              f"{rm:>5.0%} ({rlo:.0%}-{rhi:.0%})".ljust(36) + f"{om:>5.0%} ({olo:.0%}-{ohi:.0%})")

    # Planner: spread new sends across tiers 20/50/30 (reach/target/foundation)
    mix = {"reach": 0.2, "target": 0.5, "foundation": 0.3}
    blended_reply = sum(mix[t] * exp_reply_per_send[t][0] for t in mix)
    blended_offer = sum(mix[t] * exp_reply_per_send[t][1] for t in mix)
    need_r = args.goal_replies / blended_reply
    need_o = args.goal_offers / blended_offer
    print(f"\nWith a 20/50/30 reach/target/foundation mix:")
    print(f"  blended reply rate {blended_reply:.0%}  -> ~{need_r:.0f} schools to reach {args.goal_replies} replies")
    print(f"  blended offer rate {blended_offer:.0%}  -> ~{need_o:.0f} schools to expect {args.goal_offers} offer(s)")
    p_zero = (1 - blended_offer) ** 40
    print(f"  chance of ZERO offers from a 40-school list at this rate: {p_zero:.0%}")
    print("\nPriors are estimates. Under ~30 sends the output is mostly the prior; trust it more as sends grow.")

if __name__ == "__main__":
    main()
