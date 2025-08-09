import os
import sys
import argparse
import json
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Tuple, Optional
import requests
from tabulate import tabulate


YF_SCREENER_URL = "https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?scrIds={scr_id}&count=250"
YF_QUOTE_SUMMARY_URL = "https://query1.finance.yahoo.com/v10/finance/quoteSummary/{symbol}?modules=price,summaryDetail,calendarEvents"
YF_EARNINGS_CALENDAR_URL = "https://query2.finance.yahoo.com/v1/finance/calendar/earnings?symbol={symbol}"


def get_week_range(week_start_str: Optional[str]) -> Tuple[datetime, datetime]:
    now = datetime.now(timezone.utc)
    if week_start_str:
        start = datetime.fromisoformat(week_start_str).replace(tzinfo=timezone.utc)
    else:
        monday = (now - timedelta(days=now.weekday())).date()
        start = datetime(monday.year, monday.month, monday.day, tzinfo=timezone.utc)
    end = start + timedelta(days=7)
    return start, end


def fetch_candidate_tickers() -> List[str]:
    # Pull from multiple Yahoo predefined screeners to widen coverage
    screener_ids = [
        "most_actives",
        "day_gainers",
        "day_losers",
        "undervalued_large_caps",
        "growth_technology_stocks",
        "top_etfs_us",  # will be filtered out by missing market cap/earnings
    ]
    combined: List[str] = []
    for scr in screener_ids:
        try:
            r = requests.get(YF_SCREENER_URL.format(scr_id=scr), timeout=15)
            r.raise_for_status()
            data = r.json()
            quotes = data.get("finance", {}).get("result", [{}])[0].get("quotes", [])
            tickers = [q.get("symbol") for q in quotes if q.get("symbol")]
            combined.extend(tickers)
        except Exception:
            continue
    if not combined:
        return ["AAPL", "MSFT", "GOOGL", "AMZN", "META", "TSLA", "NVDA"]
    # De-duplicate preserve order
    return list(dict.fromkeys(combined))


def get_market_cap_usd(symbol: str) -> Optional[float]:
    try:
        url = YF_QUOTE_SUMMARY_URL.format(symbol=symbol)
        r = requests.get(url, timeout=15)
        r.raise_for_status()
        data = r.json()
        result = data.get("quoteSummary", {}).get("result", [{}])[0]
        price = result.get("price", {})
        market_cap_obj = price.get("marketCap") or {}
        market_cap = market_cap_obj.get("raw")
        if market_cap is None:
            sd = result.get("summaryDetail", {})
            mc = (sd.get("marketCap") or {}).get("raw")
            market_cap = mc
        if market_cap is None:
            return None
        return float(market_cap)
    except Exception:
        return None


def fetch_earnings_date_and_session(symbol: str) -> List[Tuple[datetime, Optional[str]]]:
    # Returns list of (datetime_utc, session) for upcoming known dates using quoteSummary(calendarEvents)
    try:
        url = YF_QUOTE_SUMMARY_URL.format(symbol=symbol)
        r = requests.get(url, timeout=15)
        r.raise_for_status()
        data = r.json()
        result = data.get("quoteSummary", {}).get("result", [{}])[0]
        cal = result.get("calendarEvents", {})
        earnings = cal.get("earnings", {})
        events = earnings.get("earningsDate", [])
        results: List[Tuple[datetime, Optional[str]]] = []
        for e in events:
            dt_raw = e.get("raw")
            if dt_raw is None:
                continue
            dt = datetime.fromtimestamp(int(dt_raw), tz=timezone.utc)
            results.append((dt, None))
        return results
    except Exception:
        return []


def build_weekly_tables(week_start: datetime, week_end: datetime) -> Tuple[List[Dict], List[Dict]]:
    candidates = fetch_candidate_tickers()

    rows: List[Dict] = []
    for sym in candidates:
        earnings_list = fetch_earnings_date_and_session(sym)
        if not earnings_list:
            continue
        for dt, session in earnings_list:
            if week_start <= dt < week_end:
                mc = get_market_cap_usd(sym)
                if mc is None or mc < 1_000_000_000:
                    continue
                # Infer session if missing: assume AMC for UTC evening, else BMO
                if session not in ("BMO", "AMC"):
                    session = "AMC" if dt.hour >= 20 or dt.hour < 3 else "BMO"
                rows.append({
                    "ticker": sym,
                    "market_cap": mc,
                    "report_dt": dt,
                    "session": session,
                })

    # Split BMO/AMC
    bmo = [r for r in rows if r["session"] == "BMO"]
    amc = [r for r in rows if r["session"] == "AMC"]

    # Sort
    key_func = lambda r: (r["report_dt"], r["ticker"])  # type: ignore
    bmo.sort(key=key_func)
    amc.sort(key=key_func)

    return bmo, amc


def format_table(rows: List[Dict]) -> str:
    if not rows:
        return "(none)"
    display = []
    for r in rows:
        display.append({
            "Ticker": r["ticker"],
            "MarketCap": f"${r['market_cap']/1_000_000_000:.1f}B",
            "ReportDate": r["report_dt"].strftime("%Y-%m-%d"),
            "Session": r["session"],
        })
    return tabulate(display, headers="keys", tablefmt="github", showindex=False)


def main():
    parser = argparse.ArgumentParser(description="Weekly earnings filter (> $1B market cap)")
    parser.add_argument("--week-start", type=str, help="YYYY-MM-DD for week start (default: this Monday UTC)")
    args = parser.parse_args()

    start, end = get_week_range(args.week_start)

    bmo, amc = build_weekly_tables(start, end)

    print(f"Week: {start.date()} to {(end - timedelta(days=1)).date()} (UTC)")
    print("\nBefore Market Open (BMO):")
    print(format_table(bmo))
    print("\nAfter Market Close (AMC):")
    print(format_table(amc))


if __name__ == "__main__":
    main()