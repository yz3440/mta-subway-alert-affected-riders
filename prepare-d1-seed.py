"""Turn the TSV files in ./data into SQL files that load into Cloudflare D1.

Run data-preparation.py first, or unzip the pre-processed data into ./data.
See "Populating the Database" in README.md for how to load the output.
"""

import json
import shutil
from pathlib import Path

import polars as pl

DATA_DIR = Path("./data")
SEED_DIR = DATA_DIR / "d1-seed"

# D1 rejects SQL statements longer than 100 KB.
MAX_STATEMENT_BYTES = 90_000


def sql_string(value):
    return "'" + value.replace("'", "''") + "'"


def write_inserts(path, table, columns, rows):
    """Write rows of SQL literals as INSERT statements within D1's size limit."""
    prefix = f"INSERT INTO {table} ({', '.join(columns)}) VALUES\n"
    with open(path, "w", encoding="utf-8") as f:
        batch, batch_bytes = [], 0
        for row in rows:
            values = f"({','.join(row)})"
            size = len(values.encode("utf-8")) + 2
            if batch and len(prefix) + batch_bytes + size > MAX_STATEMENT_BYTES:
                f.write(prefix + ",\n".join(batch) + ";\n")
                batch, batch_bytes = [], 0
            batch.append(values)
            batch_bytes += size
        if batch:
            f.write(prefix + ",\n".join(batch) + ";\n")


def read_alerts():
    return (
        pl.read_csv(DATA_DIR / "mta_subway_alerts.tsv", separator="\t")
        .with_columns(
            pl.col("timestamp").str.slice(0, 19).str.replace("T", " "),
            pl.col("description").fill_null(""),
        )
        .sort("alert_id")
    )


def alert_rows(alerts):
    for alert in alerts.iter_rows(named=True):
        lines = alert["affected_lines"].strip("{}").split(",")
        yield (
            str(alert["alert_id"]),
            str(alert["event_id"]),
            str(alert["update_number"]),
            sql_string(alert["timestamp"]),
            sql_string(json.dumps(lines, separators=(",", ":"))),
            sql_string(alert["status_label"]),
            sql_string(alert["description"]),
        )


def read_daily_ridership():
    """Sum the per-fare-type records into one row per station per day."""
    hour = pl.col("timestamp").str.slice(11, 2).cast(pl.Int8)
    return (
        pl.scan_csv(
            DATA_DIR / "mta_subway_hourly_ridership.tsv",
            separator="\t",
            schema_overrides={"ridership": pl.Float64},
        )
        .group_by("timestamp", "complex_id")
        .agg(pl.col("ridership").sum().cast(pl.Int64))
        .with_columns(date=pl.col("timestamp").str.slice(0, 10), hour=hour)
        .group_by("date", "complex_id")
        .agg("hour", "ridership")
        .sort("date", "complex_id")
        .collect(engine="streaming")
    )


def daily_ridership_rows(days):
    for day in days.iter_rows(named=True):
        hourly = [None] * 24
        for hour, ridership in zip(day["hour"], day["ridership"]):
            hourly[hour] = ridership
        yield (
            sql_string(day["date"]),
            str(day["complex_id"]),
            sql_string(json.dumps(hourly, separators=(",", ":"))),
        )


if __name__ == "__main__":
    shutil.rmtree(SEED_DIR, ignore_errors=True)
    SEED_DIR.mkdir(parents=True)

    # One file per month keeps each D1 request to a few megabytes.
    print("Writing alerts")
    alerts = read_alerts()
    months = alerts.with_columns(month=pl.col("timestamp").str.slice(0, 7))
    for index, (key, group) in enumerate(
        sorted(months.partition_by("month", as_dict=True).items()), start=1
    ):
        write_inserts(
            SEED_DIR / f"{index:04d}_alerts_{key[0]}.sql",
            "alerts",
            (
                "alert_id",
                "event_id",
                "update_number",
                "timestamp",
                "affected_lines",
                "status_label",
                "description",
            ),
            alert_rows(group),
        )

    print("Writing ridership")
    ridership = read_daily_ridership()
    months = ridership.with_columns(month=pl.col("date").str.slice(0, 7))
    for index, (key, group) in enumerate(
        sorted(months.partition_by("month", as_dict=True).items()), start=1001
    ):
        write_inserts(
            SEED_DIR / f"{index:04d}_ridership_{key[0]}.sql",
            "daily_ridership",
            ("date", "complex_id", "hourly"),
            daily_ridership_rows(group),
        )

    print(f"Wrote {len(list(SEED_DIR.glob('*.sql')))} files to {SEED_DIR}")
