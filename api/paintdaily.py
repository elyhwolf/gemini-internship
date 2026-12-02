from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import base64
import json
import re
import time
import urllib.request
import zlib

# Permanent cloud storage ID for PaintDaily leaderboard & observability telemetry
STORE_ID = "ff808181a2289a8e01a23779158558d1"
IN_MEMORY_STORE = None

MAX_DAILY_DAYS = 30
MAX_DAILY_ENTRIES = 100
MAX_ALLTIME = 50
MAX_EVENTS = 40
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")


def _default_store():
    return {
        "daily": {},
        "allTime": [],
        "analytics": {
            "totalViews": 0,
            "totalStarts": 0,
            "totalCompletions": 0,
            "totalShares": 0,
            "totalPngDownloads": 0,
            "totalErrors": 0,
            "totalScoreSum": 0,
            "totalDeltaESum": 0.0,
            "totalTriesCount": 0,
            "totalStudyMs": 0,
            "totalStudyCount": 0,
            "totalMixMs": 0,
            "totalMixCount": 0,
            "buckets": {
                "0-2499": 0,
                "2500-3499": 0,
                "3500-4199": 0,
                "4200-4699": 0,
                "4700-5000": 0,
            },
            "dailySpecimens": {},
            "events": [],
        },
    }


def _ensure_shape(data):
    base = _default_store()
    if not isinstance(data, dict):
        return base
    if isinstance(data.get("daily"), dict):
        base["daily"] = data["daily"]
    if isinstance(data.get("allTime"), list):
        base["allTime"] = data["allTime"]
    if isinstance(data.get("analytics"), dict):
        a = data["analytics"]
        for k, v in base["analytics"].items():
            if k in a and type(a[k]) is type(v):
                if k == "buckets":
                    for bk in v:
                        if isinstance(a[k].get(bk), (int, float)):
                            base["analytics"]["buckets"][bk] = int(a[k][bk])
                else:
                    base["analytics"][k] = a[k]
    return base


def _fetch_store(retry=True):
    global IN_MEMORY_STORE
    url = f"https://api.restful-api.dev/objects/{STORE_ID}"
    req = urllib.request.Request(url, headers={"User-Agent": "PaintDaily/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=6) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            d = payload.get("data") if isinstance(payload, dict) else None
            if isinstance(d, dict) and d.get("blob"):
                raw = zlib.decompress(base64.b64decode(d["blob"])).decode("utf-8")
                parsed = _ensure_shape(json.loads(raw))
                IN_MEMORY_STORE = parsed
                return parsed, "CLOUD"
            parsed = _default_store()
            IN_MEMORY_STORE = parsed
            return parsed, "CLOUD"
    except Exception:
        if retry:
            time.sleep(0.25)
            return _fetch_store(retry=False)
    if IN_MEMORY_STORE is None:
        IN_MEMORY_STORE = _default_store()
    return IN_MEMORY_STORE, "MEMORY_FALLBACK"


def _save_store(store, retry=True):
    global IN_MEMORY_STORE
    IN_MEMORY_STORE = store
    url = f"https://api.restful-api.dev/objects/{STORE_ID}"
    compressed = base64.b64encode(
        zlib.compress(json.dumps(store, separators=(",", ":")).encode("utf-8"))
    ).decode("ascii")
    payload = {"name": "paintdaily_store_v1", "data": {"blob": compressed}}
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": "PaintDaily/1.0"},
        method="PUT",
    )
    try:
        with urllib.request.urlopen(req, timeout=6):
            return True
    except Exception:
        if retry:
            time.sleep(0.25)
            return _save_store(store, retry=False)
    return False


def _clean_name(val):
    cleaned = re.sub(r"\s+", " ", str(val or "")).strip()
    cleaned = re.sub(r"[^A-Za-z0-9 _.\-]", "", cleaned)[:22].strip()
    return cleaned


def _clean_date(val):
    s = str(val or "").strip()
    if DATE_RE.match(s):
        return s
    return time.strftime("%Y-%m-%d", time.gmtime())


def _clean_swatches(swatches):
    if not isinstance(swatches, list):
        return []
    out = []
    for pair in swatches[:5]:
        if isinstance(pair, list) and len(pair) == 2:
            a, b = str(pair[0]), str(pair[1])
            if HEX_RE.match(a) and HEX_RE.match(b):
                out.append([a.upper(), b.upper()])
    return out


def _bucket_for(score):
    if score >= 4700:
        return "4700-5000"
    if score >= 4200:
        return "4200-4699"
    if score >= 3500:
        return "3500-4199"
    if score >= 2500:
        return "2500-3499"
    return "0-2499"


def _push_event(analytics, ev_type, detail, status="OK"):
    events = analytics.get("events")
    if not isinstance(events, list):
        events = []
    events.insert(
        0,
        {
            "ts": int(time.time() * 1000),
            "type": str(ev_type)[:32],
            "detail": str(detail)[:110],
            "status": str(status)[:16],
        },
    )
    analytics["events"] = events[:MAX_EVENTS]


def _sort_entries(entries):
    return sorted(
        entries,
        key=lambda e: (-int(e.get("score", 0)), float(e.get("avgDeltaE", 99.9)), int(e.get("ts", 0))),
    )


def _prune_old_days(mapping):
    if len(mapping) <= MAX_DAILY_DAYS:
        return
    for old_key in sorted(mapping.keys())[:-MAX_DAILY_DAYS]:
        mapping.pop(old_key, None)


def _summarize_analytics(store, date_key, storage_mode, started_at):
    a = store["analytics"]
    views = int(a.get("totalViews", 0))
    starts = int(a.get("totalStarts", 0))
    completions = int(a.get("totalCompletions", 0))
    shares = int(a.get("totalShares", 0))
    pngs = int(a.get("totalPngDownloads", 0))
    errors = int(a.get("totalErrors", 0))

    denom_starts = max(starts, completions, 1) if (starts or completions) else 0
    completion_rate = round((completions / denom_starts) * 100, 1) if denom_starts else 0.0
    share_rate = round(((shares + pngs) / completions) * 100, 1) if completions else 0.0
    avg_score = round(a.get("totalScoreSum", 0) / completions) if completions else 0
    tries_cnt = int(a.get("totalTriesCount", 0))
    avg_de = round(a.get("totalDeltaESum", 0.0) / tries_cnt, 2) if tries_cnt else 0.0
    study_cnt = int(a.get("totalStudyCount", 0))
    avg_study_sec = round((a.get("totalStudyMs", 0) / study_cnt) / 1000.0, 1) if study_cnt else 0.0
    mix_cnt = int(a.get("totalMixCount", 0))
    avg_mix_sec = round((a.get("totalMixMs", 0) / mix_cnt) / 1000.0, 1) if mix_cnt else 0.0

    raw_specs = a.get("dailySpecimens", {}).get(date_key, {})
    specimens = []
    for idx in range(5):
        rec = raw_specs.get(str(idx)) or {}
        cnt = int(rec.get("count", 0))
        specimens.append(
            {
                "index": idx,
                "count": cnt,
                "avgPts": round(rec.get("ptsSum", 0) / cnt) if cnt else 0,
                "avgDeltaE": round(rec.get("deSum", 0.0) / cnt, 1) if cnt else 0.0,
            }
        )

    latency_ms = max(1, int((time.time() - started_at) * 1000))
    status = "OPERATIONAL" if (storage_mode == "CLOUD" and errors < 25) else "DEGRADED"

    return {
        "totalViews": views,
        "totalStarts": starts,
        "totalCompletions": completions,
        "totalShares": shares,
        "totalPngDownloads": pngs,
        "totalErrors": errors,
        "completionRate": completion_rate,
        "shareRate": share_rate,
        "avgScore": avg_score,
        "avgDeltaE": avg_de,
        "avgStudySec": avg_study_sec,
        "avgMixSec": avg_mix_sec,
        "buckets": a.get("buckets", {}),
        "dailySpecimens": specimens,
        "events": a.get("events", [])[:20],
        "health": {
            "status": status,
            "storage": storage_mode,
            "latencyMs": latency_ms,
            "serverTs": int(time.time() * 1000),
        },
    }


class handler(BaseHTTPRequestHandler):
    def _send_json(self, data, code=200):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        started_at = time.time()
        try:
            query = parse_qs(urlparse(self.path).query)
            date_key = _clean_date((query.get("date") or [""])[0])
            store, storage_mode = _fetch_store()

            daily_list = _sort_entries(store["daily"].get(date_key, []))[:25]
            all_time_list = _sort_entries(store.get("allTime", []))[:25]
            analytics = _summarize_analytics(store, date_key, storage_mode, started_at)

            self._send_json(
                {
                    "date": date_key,
                    "dailyLeaderboard": daily_list,
                    "allTimeLeaderboard": all_time_list,
                    "analytics": analytics,
                }
            )
        except Exception as exc:
            self._send_json({"error": str(exc)}, 500)

    def do_POST(self):
        started_at = time.time()
        try:
            length = int(self.headers.get("Content-Length", 0))
            if length > 65536:
                self._send_json({"error": "payload too large"}, 413)
                return
            body = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
            action = str(body.get("action") or "").strip()
            date_key = _clean_date(body.get("date"))

            store, storage_mode = _fetch_store()
            a = store["analytics"]

            if action == "track":
                ev = str(body.get("event") or "").strip()
                meta = body.get("meta") if isinstance(body.get("meta"), dict) else {}

                if ev == "page_view":
                    a["totalViews"] = int(a.get("totalViews", 0)) + 1
                    vp = str(meta.get("viewport") or "web")[:16]
                    _push_event(a, "PAGE_VIEW", f"Session opened ({vp})")
                elif ev == "study_to_mix":
                    dur = max(0, min(180000, int(meta.get("studyMs", 0))))
                    try_idx = int(meta.get("tryIndex", 0))
                    if try_idx == 0:
                        a["totalStarts"] = int(a.get("totalStarts", 0)) + 1
                    if dur > 0:
                        a["totalStudyMs"] = int(a.get("totalStudyMs", 0)) + dur
                        a["totalStudyCount"] = int(a.get("totalStudyCount", 0)) + 1
                elif ev == "try_locked":
                    try_idx = max(0, min(4, int(meta.get("tryIndex", 0))))
                    pts = max(0, min(1000, int(meta.get("pts", 0))))
                    de = max(0.0, min(150.0, float(meta.get("deltaE", 0.0))))
                    mix_ms = max(0, min(300000, int(meta.get("mixMs", 0))))
                    cname = str(meta.get("colorName") or f"Specimen {try_idx + 1}")[:32]

                    a["totalDeltaESum"] = float(a.get("totalDeltaESum", 0.0)) + de
                    a["totalTriesCount"] = int(a.get("totalTriesCount", 0)) + 1
                    if mix_ms > 0:
                        a["totalMixMs"] = int(a.get("totalMixMs", 0)) + mix_ms
                        a["totalMixCount"] = int(a.get("totalMixCount", 0)) + 1

                    specs_all = a.setdefault("dailySpecimens", {})
                    day_specs = specs_all.setdefault(date_key, {})
                    rec = day_specs.setdefault(str(try_idx), {"count": 0, "ptsSum": 0, "deSum": 0.0})
                    rec["count"] = int(rec.get("count", 0)) + 1
                    rec["ptsSum"] = int(rec.get("ptsSum", 0)) + pts
                    rec["deSum"] = float(rec.get("deSum", 0.0)) + de
                    _prune_old_days(specs_all)

                    _push_event(a, "TRY_LOCKED", f"#{try_idx + 1} {cname}: {pts} pts (dE {de:.1f})")
                elif ev == "edition_completed":
                    score = max(0, min(5000, int(meta.get("score", 0))))
                    a["totalCompletions"] = int(a.get("totalCompletions", 0)) + 1
                    a["totalScoreSum"] = int(a.get("totalScoreSum", 0)) + score
                    bk = _bucket_for(score)
                    a["buckets"][bk] = int(a["buckets"].get(bk, 0)) + 1
                    _push_event(a, "EDITION_DONE", f"Completed {date_key}: {score:,} / 5,000")
                elif ev == "share_copied":
                    a["totalShares"] = int(a.get("totalShares", 0)) + 1
                    _push_event(a, "SHARE_COPY", "Ledger scorecard copied to clipboard")
                elif ev == "png_downloaded":
                    a["totalPngDownloads"] = int(a.get("totalPngDownloads", 0)) + 1
                    _push_event(a, "PNG_EXPORT", "Swatch plate PNG exported")
                elif ev == "client_error":
                    a["totalErrors"] = int(a.get("totalErrors", 0)) + 1
                    msg = str(meta.get("message") or "Unknown client error")[:90]
                    _push_event(a, "CLIENT_ERR", msg, status="ERROR")
                else:
                    self._send_json({"error": "unknown event"}, 400)
                    return

                _save_store(store)
                self._send_json({"ok": True})
                return

            if action == "submit_score":
                name = _clean_name(body.get("name"))
                if len(name) < 2:
                    self._send_json({"error": "Enter a name (2-22 characters)."}, 400)
                    return

                score = max(0, min(5000, int(body.get("score", 0))))
                avg_de = round(max(0.0, min(150.0, float(body.get("avgDeltaE", 0.0)))), 2)
                edition = max(1, int(body.get("edition", 1)))
                rank_title = str(body.get("rank") or "Colorist")[:32]
                swatches = _clean_swatches(body.get("swatches"))
                ts = int(time.time() * 1000)

                entry = {
                    "name": name,
                    "score": score,
                    "avgDeltaE": avg_de,
                    "edition": edition,
                    "date": date_key,
                    "rank": rank_title,
                    "swatches": swatches,
                    "ts": ts,
                }

                # Upsert into today's daily board (dedupe by name)
                day_entries = store["daily"].get(date_key, [])
                lower = name.lower()
                day_entries = [e for e in day_entries if str(e.get("name", "")).lower() != lower]
                day_entries.append(entry)
                day_entries = _sort_entries(day_entries)[:MAX_DAILY_ENTRIES]
                store["daily"][date_key] = day_entries
                _prune_old_days(store["daily"])

                # Update All-Time Hall of Fame (dedupe by name + date)
                all_time = store.get("allTime", [])
                all_time = [
                    e
                    for e in all_time
                    if not (str(e.get("name", "")).lower() == lower and e.get("date") == date_key)
                ]
                all_time.append(entry)
                all_time = _sort_entries(all_time)[:MAX_ALLTIME]
                store["allTime"] = all_time

                _push_event(a, "LEADERBOARD", f"{name} posted {score:,} / 5,000 (#{edition})")
                _save_store(store)

                player_rank = next(
                    (i + 1 for i, e in enumerate(day_entries) if str(e.get("name", "")).lower() == lower),
                    None,
                )
                analytics = _summarize_analytics(store, date_key, storage_mode, started_at)

                self._send_json(
                    {
                        "ok": True,
                        "playerRank": player_rank,
                        "totalPlayers": len(day_entries),
                        "dailyLeaderboard": day_entries[:25],
                        "allTimeLeaderboard": all_time[:25],
                        "analytics": analytics,
                    }
                )
                return

            self._send_json({"error": "invalid action"}, 400)
        except Exception as exc:
            self._send_json({"error": str(exc)}, 500)
