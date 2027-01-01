# MTA Subway Alert Affected Riders

Project for the [MTA Open Data Challenge 2024](https://new.mta.info/article/mta-open-data-challenge).

[![platform demo](./assets/demo.gif)](demo.gif)

This project provides an interactive visualization platform ([mta-subway-alert-affected-riders.yufeng.place](https://mta-subway-alert-affected-riders.yufeng.place)) that maps the relationship between MTA subway service disruptions and ridership patterns. By correlating service alerts with station entry data, we visualize the number of riders potentially affected by service disruptions through an interactive heatmap and station-level grid cells.

[![timelapse](./assets/timelapse.gif)](demo.gif)
[Watch the full timelapse on YouTube](https://youtu.be/lxuKAirvQeg)

The analysis spans 31 months (February 2022 through August 2024), allowing users to select any date and explore:

- A dynamic heatmap showing potentially affected ridership across the subway system
- A station-level grid cell map for detailed analysis
- Interactive timeline views for each station showing relevant service alerts throughout the day
- Hover functionality revealing detailed station and alert information

> **Important Disclaimer**: My estimation provides an upper bound of affected riders. The actual number of riders affected is likely significantly lower because:
>
> - Not all stops along a disrupted line are necessarily affected by the reported incident
> - Some riders may have alternative routes available
> - The alert may affect only a specific segment of the line
> - Some riders may have been informed of the disruption before entering the station

## Datasets

![data-relation-and-project-screenshot](./assets/data-relations.png)

This repository contains code to process New York MTA (Metropolitan Transportation Authority) data from three main datasets:

1. [MTA Subway Stations](https://data.ny.gov/Transportation/MTA-Subway-Stations/39hk-dx4f/about_data) - Station locations and route information
2. [MTA Service Alerts](https://data.ny.gov/Transportation/MTA-Service-Alerts-Beginning-April-2020/7kct-peq7/about_data) - Real-time service alerts and disruptions (2020-04-28 to 2024-08-30 when accessed)
3. [MTA Subway Hourly Ridership](https://data.ny.gov/Transportation/MTA-Subway-Hourly-Ridership-Beginning-July-2020/wujg-7c2s/about_data) - Hourly ridership data by station (2022-02-01 to 2024-10-01 when accessed)

Note: This project analyzes the overlapping period between the alerts and ridership datasets (2022-02-01 to 2024-08-30).

## Data Preparation

### Pre-processed Data

For convenience, a pre-processed version of the data is available in on [Google Drive](https://drive.google.com/file/d/1SjwkXG433pYX8iXkEFWZv20RE-rFmVy5/view?usp=sharing). You can use these files directly if you don't need to process the raw data yourself.

### Processing Raw Data

Due to size limitations, the original datasets are not included in this repository. Please download them from the official sources linked above.

1. Install required dependencies:

```bash
pip install -r requirement.txt
```

2. Download the CSV files from the links above and place them in a `datasets` folder with the following names:

   - `MTA_Subway_Stations_20241024.csv`
   - `MTA_Service_Alerts__Beginning_April_2020_20241014.csv`
   - `MTA_Subway_Hourly_Ridership__Beginning_February_2022_20241014.csv`

3. Run the data preparation script.

```bash
python data-preparation.py
```

### What does the script do

The script `data-preparation.py` processes these CSV files and generates TSV files. The processed files will be created in the `/data` folder:

- `mta_stations.tsv`
- `mta_subway_alerts.tsv`
- `mta_subway_hourly_ridership.tsv`

The script performs several key transformations:

- Filters for subway lines of interest
- Converts timestamps to standardized format
- Structures station information for geospatial analysis
- Prepares data in TSV format for the database import

## Populating the Database

The website reads from a [Cloudflare D1](https://developers.cloudflare.com/d1/) database. The commands below run from the `website` directory and use the [`cf` CLI](https://developers.cloudflare.com/cf/), which `npm install` sets up for you.

### Database Structure

The schema is in [`website/migrations`](./website/migrations/). It has three tables:

1. **stations**: coordinates and subway lines of each station complex. The stations themselves are included in the migrations.
2. **alerts**: service alerts with their timestamp, affected lines, and description, indexed by `timestamp`.
3. **daily_ridership**: riders entering each station. There is one row per station per day, holding an array of 24 hourly counts, so that loading a day reads hundreds of rows instead of ten thousand.

All dates and timestamps are in New York local time.

### Loading Data

1. Generate the SQL files. This needs the TSV files from the data preparation step in `/data`, and writes to `/data/d1-seed`:

```bash
python prepare-d1-seed.py
```

2. Create a database, and put the `uuid` it prints into [`website/cloudflare.config.ts`](./website/cloudflare.config.ts):

```bash
cd website
npm install
npx cf auth login
npx cf d1 create --name mta-subway-alert-affected-riders
```

3. Create the tables, then load the data:

```bash
npx cf d1 migrations apply <database-id>
npx cf d1 migrations apply <database-id> --dir ../data/d1-seed --table d1_seed
```

Loading writes about 800,000 rows, which is more than the daily limit of the Workers Free plan. To load the local development database instead, add `--local` to both commands.

## The Website

The website is a [TanStack Router](https://tanstack.com/router) single-page app built with Vite. A [Cloudflare Worker](https://developers.cloudflare.com/workers/) serves it together with the API that queries the database.

> **Note**: The core data aggregation logic for calculating potentially affected ridership is in [`website/worker/summarize-day.ts`](./website/worker/summarize-day.ts). It correlates alerts with station ridership and adds up the affected passengers.

### Development

Load the local database as described above, then start the development server from the `website` directory:

```bash
npm run dev
```

Other commands:

```bash
npm run test       # unit tests
npm run typecheck
npm run lint
```

### Deployment

To deploy your own copy, change `domains` in [`website/cloudflare.config.ts`](./website/cloudflare.config.ts) to a domain on your Cloudflare account, or remove it to use a `workers.dev` URL. Then run:

```bash
npm run deploy
```

## Preliminary Data Analysis

The [`/analysis`](./analysis/) directory contains exploratory visualizations examining the relationship between MTA service alerts and ridership patterns from February 2022 through August 2024.

While these visualizations offer insights into weekly patterns, monthly trends, and correlation between alerts and affected ridership, they use a simplified methodology that provides upper-bound estimates.

The analysis counts riders entering stations with disrupted lines within 30 minutes of alerts, but could be improved by considering specific line segments affected, alternative routes, alert severity, and transfer patterns. For a more detailed view, visit the interactive visualization platform at ([mta-subway-alert-affected-riders.yufeng.place](https://mta-subway-alert-affected-riders.yufeng.place)), which implements some of these methodological improvements.
