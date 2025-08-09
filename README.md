# Weekly Earnings Filter (>$1B Market Cap)

This utility fetches the weekly earnings calendar, filters to companies with market cap > $1B, and prints two tables:
- Before Market Open (BMO)
- After Market Close (AMC)

By default it uses `yfinance` to discover earnings dates and market caps. You can optionally provide a Finnhub API key to widen coverage.

## Setup

1. Use system Python 3.10+.
2. Install dependencies (no virtualenv required in this environment):

```bash
pip3 install --break-system-packages -r requirements.txt
```

## Run

```bash
python3 earnings_weekly.py
```

Optional custom week start (YYYY-MM-DD):

```bash
python3 earnings_weekly.py --week-start 2025-08-11
```

Notes:
- Market cap and earnings dates are fetched from Yahoo Finance JSON endpoints; session is inferred when not provided.
- Only companies with market cap > $1B are shown, split into BMO/AMC.